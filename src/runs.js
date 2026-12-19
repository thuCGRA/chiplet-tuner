import fsp from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  JsonCache,
  exists,
  httpError,
  readText,
  readTextTail,
  runCommand,
  safeRunName,
  statOrNull,
  toInt,
  toPosixRelative,
} from './util.js'

const ITER_PATTERN = /^iter_(\d{1,3})$/
const PROBE_PATTERN = /^(?:probe|v)_\d+$/

function padIteration(iteration) {
  return `iter_${String(iteration).padStart(3, '0')}`
}

function asArray(value) {
  return Array.isArray(value) ? value : []
}

function asObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value) ? value : null
}

function unique(values) {
  return [...new Set(values.filter(value => typeof value === 'string' && value.length > 0))]
}

function toNumber(value) {
  return typeof value === 'number' && Number.isFinite(value) ? value : null
}

function compactHardware(hardware) {
  const hw = asObject(hardware)
  if (hw === null) return null
  const chiplets = asArray(hw.chiplets).map((chiplet) => {
    const c = asObject(chiplet) ?? {}
    return {
      type: typeof c.type === 'string' ? c.type : null,
      compute_units: toNumber(c.compute_units),
      buffer_size: toNumber(c.buffer_size),
      macs: typeof c.macs === 'string' ? c.macs : null,
    }
  })
  return {
    chip_x: toNumber(hw.chip_x),
    chip_y: toNumber(hw.chip_y),
    num_chiplets: toNumber(hw.num_chiplets) ?? chiplets.length,
    dram_bw: toNumber(hw.dram_bw),
    nop_bw: toNumber(hw.nop_bw),
    micro_batch: toNumber(hw.micro_batch),
    tensor_parall: toNumber(hw.tensor_parall),
    chiplets,
  }
}

function hardwareSummary(hardware) {
  const hw = compactHardware(hardware)
  if (hw === null) return null
  return {
    num_chiplets: hw.num_chiplets,
    chip_x: hw.chip_x,
    chip_y: hw.chip_y,
    types: unique(hw.chiplets.map(chiplet => chiplet.type)),
    dram_bw: hw.dram_bw,
    nop_bw: hw.nop_bw,
    micro_batch: hw.micro_batch,
    tensor_parall: hw.tensor_parall,
  }
}

function metricsFromRow(row) {
  const metrics = asObject(row?.metrics) ?? {}
  const objective = toNumber(metrics.objective) ?? toNumber(metrics.base_objective)
  return {
    latency: toNumber(metrics.latency),
    energy: toNumber(metrics.energy),
    edp: toNumber(metrics.edp),
    mc: toNumber(metrics.mc),
    objective,
    inner: toNumber(metrics.objective_inner),
    computeScale: toNumber(metrics.now_compute_scale),
    targetComputeScale: toNumber(metrics.target_compute_scale),
    penalty: toNumber(metrics.compute_budget_penalty),
    weights: {
      latency: toNumber(metrics.objective_weight_latency),
      energy: toNumber(metrics.objective_weight_energy),
      mc: toNumber(metrics.objective_weight_mc),
    },
  }
}

function roundCompact(round, appliedChange) {
  return {
    iteration: toInt(round?.iteration, 0, 0, 999),
    tool: typeof round?.tool === 'string' ? round.tool : null,
    toolName: typeof round?.tool_name === 'string' ? round.tool_name : null,
    menu: asArray(round?.menu),
    probes: toInt(round?.probes, 0, 0, 100000),
    reused: toInt(round?.reused, 0, 0, 100000),
    base: typeof round?.base === 'string' ? round.base : null,
    champion: typeof round?.champion === 'string' ? round.champion : null,
    championObjective: toNumber(round?.champion_objective),
    championInnerObjective: toNumber(round?.champion_inner_objective),
    baseObjective: toNumber(round?.base_objective),
    previousBestObjective: toNumber(round?.previous_best_objective),
    gainVsBasePct: toNumber(round?.gain_vs_base_pct),
    gainVsBestPct: toNumber(round?.gain_vs_best_pct),
    beatRecord: round?.beat_record === true,
    termination: typeof round?.termination === 'string' ? round.termination : null,
    tokens: toNumber(round?.tokens),
    llmCalls: toNumber(round?.llm_calls),
    llmSeconds: toNumber(round?.llm_seconds),
    wallSeconds: toNumber(round?.wall_seconds),
    weights: asObject(round?.objective_weights),
    appliedChange: asObject(appliedChange) ?? null,
  }
}

function parseBaselineCsv(text) {
  const lines = text.split(/\r?\n/).filter(line => line.trim().length > 0)
  if (lines.length < 2) return null
  const headers = lines[0].split(',').map(value => value.trim())
  const values = lines[1].split(',').map(value => Number.parseFloat(value.trim()))
  const row = {}
  headers.forEach((header, index) => {
    row[header] = Number.isFinite(values[index]) ? values[index] : null
  })
  if (row.latency == null || row.energy == null || row.mc == null) return null
  return {
    latency: row.latency,
    energy: row.energy,
    edp: row.edp ?? null,
    mc: row.mc,
    objective: row.latency * row.energy * row.mc,
    estimated: true,
  }
}

export class RunStore {
  constructor(service) {
    this.service = service
    this.cache = new JsonCache()
    this.listCache = { at: 0, value: null, projectRoot: '' }
    this.infoCache = new Map()
  }

  get settings() {
    return this.service.settings
  }

  get paths() {
    return this.service.paths
  }

  clear() {
    this.cache.clear()
    this.listCache = { at: 0, value: null, projectRoot: '' }
    this.infoCache.clear()
  }

  async listIterDirs(runDir) {
    let entries
    try {
      entries = await fsp.readdir(runDir, { withFileTypes: true })
    } catch {
      return []
    }
    return entries
      .filter(entry => entry.isDirectory() && ITER_PATTERN.test(entry.name))
      .map(entry => ({
        name: entry.name,
        iteration: Number.parseInt(ITER_PATTERN.exec(entry.name)[1], 10),
        dir: path.join(runDir, entry.name),
      }))
      .sort((a, b) => a.iteration - b.iteration)
  }

  async readBaseline(runDir, state, summaryRows) {
    const direct = summaryRows.find(row => toInt(row?.iteration, -1, 0, 999) === 0 && metricsFromRow(row).objective != null)
    if (direct !== undefined) return metricsFromRow(direct).objective
    const csv = await readText(path.join(runDir, 'iter_000', 'search_res.csv'), 64 * 1024)
    const parsed = parseBaselineCsv(csv)
    if (parsed !== null) return parsed.objective
    const latest = asObject(state?.latest_metrics_row)
    const change = toNumber(latest?.objective_change_vs_initial)
    const objective = toNumber(latest?.metrics?.objective)
    if (change != null && objective != null && change > -1) return objective / (1 + change)
    return null
  }

  async runInfo(name, options = {}) {
    const runName = safeRunName(name)
    const now = Date.now()
    const cached = this.infoCache.get(runName)
    if (options.force !== true && cached !== undefined && now - cached.at < 1500) return cached.value

    const runDir = path.join(this.paths.runsDir, runName)
    const stat = await statOrNull(runDir)
    if (stat === null || !stat.isDirectory()) {
      throw httpError(`run 不存在: ${runName}`, 404, 'RUN_NOT_FOUND')
    }
    const summary = await this.cache.get(path.join(runDir, 'tuning_summary.json'))
    const metrics = await this.cache.get(path.join(runDir, 'tuning_metrics.json'))
    const state = await this.cache.get(path.join(runDir, 'langgraph_state.json'))
    const timing = await this.cache.get(path.join(runDir, 'timing_summary.json'))
    const bestHardwareFile = await this.cache.get(path.join(runDir, 'best_hardware.json'))
    const iterDirs = await this.listIterDirs(runDir)
    const metricsRows = asArray(metrics?.rows).length > 0
      ? asArray(metrics.rows)
      : asArray(summary?.iteration_metrics)
    const appliedByIteration = new Map()
    for (const row of metricsRows) appliedByIteration.set(toInt(row?.iteration, -1, 0, 999), row?.applied_change)

    const rounds = []
    for (const iter of iterDirs) {
      const roundSummary = await this.cache.get(path.join(iter.dir, 'round_summary.json'))
      if (roundSummary === null) continue
      rounds.push(roundCompact(roundSummary, appliedByIteration.get(iter.iteration)))
    }
    const baseline = await this.readBaseline(runDir, state, metricsRows)
    const best = asObject(summary?.best) ?? asObject(state?.best) ?? null
    let bestScore = toNumber(best?.score)
    if (bestScore === null) {
      const candidates = rounds.map(round => round.championObjective).filter(value => value != null)
      if (candidates.length > 0) bestScore = Math.min(...candidates)
      else if (baseline != null) bestScore = baseline
    }
    const bestIteration = toNumber(best?.iteration) ?? (rounds.length > 0 ? rounds[rounds.length - 1].iteration : null)
    const bestHardware = compactHardware(asObject(best?.hardware) ?? bestHardwareFile)
    const bestMetrics = asObject(best?.metrics) !== null ? metricsFromRow({ metrics: best.metrics }) : null
    const lastRound = rounds.length > 0 ? rounds[rounds.length - 1] : null
    const maxIteration = iterDirs.length > 0 ? iterDirs[iterDirs.length - 1].iteration : null

    const summaryTermination = typeof summary?.termination_reason === 'string' ? summary.termination_reason : null
    const stateNode = typeof state?.last_node === 'string' ? state.last_node : null
    const jobStatus = this.service.jobs?.statusForRun(runName) ?? null
    let status = 'unknown'
    if (summary !== null || stateNode === 'finalize') status = 'completed'
    else if (jobStatus === 'running') status = 'running'
    else if (rounds.length > 0 || state !== null) status = jobStatus === 'stopped' ? 'stopped' : 'partial'
    if (jobStatus === 'stopped' && summary === null) status = 'stopped'

    let simulations = null
    if (metricsRows.length > 0) {
      const lastRow = metricsRows[metricsRows.length - 1]
      simulations = toInt(lastRow?.cumulative_simulations, 0, 0, 10_000_000)
    }
    if (simulations === null || simulations === 0) {
      simulations = rounds.reduce((sum, round) => sum + round.probes, 0) + (baseline != null ? 1 : 0)
    }

    const gainPct = bestScore != null && baseline != null && baseline !== 0
      ? (bestScore / baseline - 1) * 100
      : null

    const timingRows = []
    const byComponent = asObject(timing?.pipeline?.by_component)
    if (byComponent !== null) {
      for (const [component, value] of Object.entries(byComponent)) {
        const entry = asObject(value) ?? {}
        timingRows.push({
          component,
          count: toInt(entry.count, 0, 0, 100000),
          totalS: toNumber(entry.total_s),
          avgS: toNumber(entry.avg_s),
          maxS: toNumber(entry.max_s),
        })
      }
      timingRows.sort((a, b) => (b.totalS ?? 0) - (a.totalS ?? 0))
    }

    const info = {
      name: runName,
      path: toPosixRelative(this.paths.projectRoot, runDir),
      status,
      iterations: summary != null ? toInt(summary.iterations, rounds.length, 0, 999) : toInt(state?.iterations, maxIteration ?? 0, 0, 999),
      completedRounds: rounds.length,
      maxIteration,
      simulations,
      bestScore,
      bestIteration,
      baseline,
      gainPct,
      termination: summaryTermination ?? lastRound?.termination ?? null,
      tools: unique(rounds.map(round => round.tool)),
      toolNames: unique(rounds.map(round => round.toolName)),
      updatedAt: Math.max(
        toNumber(stat.mtimeMs) ?? 0,
        (await statOrNull(path.join(runDir, 'tuning_summary.json')))?.mtimeMs ?? 0,
        (await statOrNull(path.join(runDir, 'langgraph_state.json')))?.mtimeMs ?? 0,
      ),
      createdAt: stat.birthtimeMs ?? stat.mtimeMs,
      hasSummary: summary !== null,
      hasMetrics: metrics !== null,
      hasCheckpoint: await exists(path.join(runDir, 'langgraph_checkpoints.sqlite')),
      hasLedger: await exists(path.join(runDir, 'design_ledger.sqlite')),
      hasTiming: timing !== null,
      ledger: asObject(summary?.ledger) ?? null,
      lastNode: stateNode,
      bestHardware: hardwareSummary(asObject(best?.hardware) ?? bestHardwareFile),
      bestMetrics,
      timing: timingRows,
      totalRecordedSeconds: toNumber(timing?.pipeline?.total_recorded_s),
      stateNextIteration: toNumber(state?.next_iteration),
      evaluatedDesigns: toNumber(summary?.evaluated_designs) ?? toNumber(state?.evaluated_designs),
      rounds,
      runDir,
    }
    this.infoCache.set(runName, { at: now, value: info })
    return info
  }

  seriesFromInfo(info) {
    const metricsRows = []
    const summary = info
    // Re-read rows lazily through the cached files; the info object keeps the derived shape.
    const rows = []
    if (summary.rounds.length > 0) {
      let cumulative = 0
      let bestSoFar = summary.baseline
      if (bestSoFar != null) {
        cumulative = 1
        rows.push({
          iteration: 0,
          phase: 'baseline',
          tool: 'none',
          probes: 1,
          reused: 0,
          objective: bestSoFar,
          best: bestSoFar,
          cumulative,
          isNewBest: true,
          termination: 'baseline',
          failedProbes: 0,
          changeVsInitial: 0,
          changeVsBest: null,
        })
      }
      for (const round of summary.rounds) {
        cumulative += round.probes
        const objective = round.championObjective
        if (bestSoFar == null || (objective != null && objective < bestSoFar)) bestSoFar = objective
        rows.push({
          iteration: round.iteration,
          phase: 'guided',
          tool: round.tool,
          toolName: round.toolName,
          probes: round.probes,
          reused: round.reused,
          objective,
          best: bestSoFar,
          cumulative,
          isNewBest: round.beatRecord,
          termination: round.termination,
          failedProbes: null,
          changeVsInitial: summary.baseline != null && summary.baseline !== 0 && objective != null
            ? objective / summary.baseline - 1
            : null,
          changeVsBest: round.gainVsBestPct != null ? round.gainVsBestPct / 100 : null,
          tokens: round.tokens,
          llmSeconds: round.llmSeconds,
          wallSeconds: round.wallSeconds,
          champion: round.champion,
          base: round.base,
        })
      }
    } else if (summary.baseline != null) {
      rows.push({
        iteration: 0,
        phase: 'baseline',
        tool: 'none',
        probes: 1,
        reused: 0,
        objective: summary.baseline,
        best: summary.baseline,
        cumulative: 1,
        isNewBest: true,
        termination: summary.termination ?? null,
        failedProbes: 0,
        changeVsInitial: 0,
        changeVsBest: null,
      })
    }
    metricsRows.push(...rows)
    return metricsRows
  }

  async series(name) {
    const info = await this.runInfo(name)
    return this.seriesFromInfo(info)
  }

  async readRunDetail(name) {
    const info = await this.runInfo(name)
    const summary = await this.cache.get(path.join(info.runDir, 'tuning_summary.json'))
    const timing = await this.cache.get(path.join(info.runDir, 'timing_summary.json'))
    const bestHardware = compactHardware(asObject(summary?.best?.hardware))
      ?? compactHardware(await this.cache.get(path.join(info.runDir, 'best_hardware.json')))
    const bestMetrics = asObject(summary?.best?.metrics) !== null
      ? metricsFromRow({ metrics: summary.best.metrics })
      : info.bestMetrics
    const axisMenu = await readText(path.join(info.runDir, 'axis_menu.md'), 48 * 1024)
    const cmd = await readText(path.join(info.runDir, 'cmd.txt'), 16 * 1024)
    const log = await this.logTail(name, 160)
    return {
      info: {
        ...info,
        rounds: undefined,
        runDir: undefined,
      },
      series: this.seriesFromInfo(info),
      rounds: info.rounds,
      bestHardware,
      bestMetrics,
      bestIteration: info.bestIteration,
      bestScore: info.bestScore,
      baseline: info.baseline,
      gainPct: info.gainPct,
      basinCoverage: asArray(summary?.basin_coverage),
      ledger: asObject(summary?.ledger) ?? null,
      evaluatedDesigns: info.evaluatedDesigns,
      nextHardware: compactHardware(summary?.next_hardware),
      llmRetrySummary: asObject(summary?.llm_retry_summary),
      timing: info.timing,
      totalRecordedSeconds: info.totalRecordedSeconds,
      axisMenu,
      cmd,
      log,
      files: {
        summary: info.hasSummary,
        metrics: info.hasMetrics,
        checkpoint: info.hasCheckpoint,
        ledger: info.hasLedger,
        timing: info.hasTiming,
        pareto: await exists(path.join(info.runDir, 'pareto_archive.json')),
      },
      paths: {
        runDir: toPosixRelative(this.paths.projectRoot, info.runDir),
        summary: toPosixRelative(this.paths.projectRoot, path.join(info.runDir, 'tuning_summary.json')),
        table: toPosixRelative(this.paths.projectRoot, path.join(info.runDir, 'tuning_metrics_table.md')),
        log: toPosixRelative(this.paths.projectRoot, path.join(this.paths.runsDir, `${info.name}.run.log`)),
      },
    }
  }

  async roundDetail(name, iteration) {
    const info = await this.runInfo(name)
    const iter = toInt(iteration, -1, 0, 999)
    if (iter < 0) throw httpError('轮次必须是 0 到 999 的整数', 400, 'BAD_ITERATION')
    const dirs = await this.listIterDirs(info.runDir)
    const target = dirs.find(entry => entry.iteration === iter)
    if (target === undefined) throw httpError(`run ${info.name} 没有轮次 ${iter}`, 404, 'ROUND_NOT_FOUND')
    const round = await this.cache.get(path.join(target.dir, 'round_summary.json'))
    const report = await this.cache.get(path.join(target.dir, 'search_report.json'))
    const decision = await this.cache.get(path.join(target.dir, 'decision.json'))
    const bottlenecks = await this.cache.get(path.join(target.dir, 'analysis', 'model_bottlenecks.json'))
    const metricsFile = await this.cache.get(path.join(info.runDir, 'tuning_metrics.json'))
    const appliedChange = asArray(metricsFile?.rows)
      .find(row => toInt(row?.iteration, -1, 0, 999) === iter)?.applied_change
    const probes = asArray(report?.probes).map((probe) => {
      const p = asObject(probe) ?? {}
      return {
        index: toInt(p.index, 0, 0, 100000),
        label: typeof p.label === 'string' ? p.label : null,
        move: typeof p.move === 'string' ? p.move : null,
        axis: typeof p.axis === 'string' ? p.axis : null,
        direction: typeof p.direction === 'string' ? p.direction : null,
        objective: toNumber(p.objective),
        improvementPct: toNumber(p.improvement_pct),
        reused: p.reused === true,
        accepted: p.accepted === true,
        error: typeof p.error === 'string' ? p.error : null,
        fingerprint: typeof p.fingerprint === 'string' ? p.fingerprint : null,
        parentIndex: toNumber(p.parent_index),
        hardware: compactHardware(p.hardware),
      }
    })
    const compactBottlenecks = asObject(bottlenecks) === null ? null : {
      selectedBy: bottlenecks.selected_by,
      analysisBase: asObject(bottlenecks.analysis_base) === null ? null : {
        objective: toNumber(bottlenecks.analysis_base.objective),
        selectionReason: bottlenecks.analysis_base.selection_reason,
      },
      candidates: asArray(bottlenecks.candidate_layers).slice(0, 6).map(layer => ({
        layerId: layer?.layer_id ?? null,
        layerName: layer?.layer_name ?? null,
        operatorGroup: layer?.operator_group ?? null,
        concernTypes: asArray(layer?.concern_types),
        rankMetric: layer?.rank_metric ?? null,
        rankValue: toNumber(layer?.rank_value),
        evidence: asArray(layer?.evidence).slice(0, 3),
        confidence: layer?.confidence ?? null,
      })),
    }
    return {
      name: info.name,
      iteration: iter,
      round: round === null ? null : roundCompact(round, appliedChange),
      report: report === null ? null : {
        tool: report.tool ?? null,
        toolName: report.tool_name ?? null,
        terminationReason: report.termination_reason ?? null,
        budget: toNumber(report.budget),
        sweeps: toNumber(report.sweeps),
        baseLabel: report.base_label ?? null,
        trend: report.trend ?? null,
      },
      probes,
      decision: asObject(decision),
      bottlenecks: compactBottlenecks,
      files: {
        hasReport: report !== null,
        hasDecision: decision !== null,
        hasBottlenecks: bottlenecks !== null,
        analysisDir: await exists(path.join(target.dir, 'analysis')),
        probeCount: probes.length,
      },
    }
  }

  async logTail(name, lines = 200) {
    const runName = safeRunName(name)
    const candidates = [
      path.join(this.paths.runsDir, `${runName}.run.log`),
      path.join(this.paths.runsDir, runName, 'run.log'),
      path.join(this.paths.dataDir, `${runName}.run.log`),
    ]
    let chosen = null
    let chosenSize = -1
    for (const candidate of candidates) {
      const info = await statOrNull(candidate)
      if (info !== null && info.isFile() && info.size >= chosenSize) {
        chosen = candidate
        chosenSize = info.size
      }
    }
    if (chosen === null) return { text: '', truncated: false, path: null, size: 0, lines: 0 }
    const tail = await readTextTail(chosen, 256 * 1024)
    const all = tail.text.split(/\r?\n/)
    const selected = all.slice(Math.max(0, all.length - toInt(lines, 160, 1, 2000)))
    return {
      text: selected.join('\n'),
      truncated: tail.truncated || selected.length < all.length,
      path: toPosixRelative(this.paths.projectRoot, chosen),
      size: tail.size,
      lines: selected.length,
    }
  }

  async armProgress(name) {
    const runName = safeRunName(name)
    const runDir = path.join(this.paths.runsDir, runName)
    const state = await this.cache.get(path.join(runDir, 'langgraph_state.json'))
    const summaryExists = await exists(path.join(runDir, 'tuning_summary.json'))
    const iterDirs = await this.listIterDirs(runDir)
    const rounds = []
    for (const iter of iterDirs) {
      const round = await this.cache.get(path.join(iter.dir, 'round_summary.json'))
      if (round !== null) rounds.push(roundCompact(round, null))
    }
    let probes = rounds.reduce((sum, round) => sum + round.probes, 0)
    const lastRound = rounds.length > 0 ? rounds[rounds.length - 1] : null
    const lastIter = iterDirs.length > 0 ? iterDirs[iterDirs.length - 1] : null
    let liveProbes = 0
    if (lastIter !== undefined && lastIter !== null
      && (lastRound === null || lastIter.iteration !== lastRound.iteration)) {
      try {
        const entries = await fsp.readdir(lastIter.dir, { withFileTypes: true })
        liveProbes = entries.filter(entry => entry.isDirectory() && PROBE_PATTERN.test(entry.name)).length
      } catch { /* ignore */ }
    }
    probes += liveProbes
    const stateBest = asObject(state?.best)?.score
    const bestScore = toNumber(stateBest) ?? lastRound?.championObjective ?? null
    return {
      name: runName,
      path: toPosixRelative(this.paths.projectRoot, runDir),
      exists: iterDirs.length > 0 || state !== null,
      completedRounds: rounds.length,
      targetRounds: toNumber(state?.iterations) ?? null,
      liveProbes,
      probes,
      currentIteration: toNumber(state?.next_iteration) ?? (lastIter !== null ? lastIter.iteration + 1 : 1),
      lastNode: typeof state?.last_node === 'string' ? state.last_node : null,
      bestScore,
      bestIteration: toNumber(asObject(state?.best)?.iteration) ?? lastRound?.iteration ?? null,
      evaluatedDesigns: toNumber(state?.evaluated_designs) ?? null,
      lastRound,
      summaryExists,
      updatedAt: (await statOrNull(path.join(runDir, 'langgraph_state.json')))?.mtimeMs ?? null,
    }
  }

  async compare(names) {
    const list = asArray(names).map(safeRunName).slice(0, 8)
    if (list.length === 0) throw httpError('至少选择一个 run', 400, 'NO_RUNS')
    const runs = []
    for (const name of list) {
      const info = await this.runInfo(name)
      runs.push({
        name,
        status: info.status,
        baseline: info.baseline,
        bestScore: info.bestScore,
        bestIteration: info.bestIteration,
        gainPct: info.gainPct,
        simulations: info.simulations,
        completedRounds: info.completedRounds,
        iterations: info.iterations,
        termination: info.termination,
        tools: info.tools,
        series: this.seriesFromInfo(info),
      })
    }
    return { runs, generatedAt: new Date().toISOString() }
  }

  async ledger(name, query = {}) {
    const runName = safeRunName(name)
    const info = await this.runInfo(runName)
    const db = path.join(info.runDir, 'design_ledger.sqlite')
    if (!(await exists(db))) throw httpError(`run ${runName} 没有 design_ledger.sqlite`, 404, 'LEDGER_NOT_FOUND')
    const script = fileURLToPath(new URL('../scripts/ledger.py', import.meta.url))
    const args = [
      this.settings.pythonPath,
      '-X', 'utf8',
      script,
      '--db', db,
      '--mode', ['list', 'stats', 'design'].includes(query.mode) ? query.mode : 'list',
      '--limit', String(toInt(query.limit, 100, 1, 500)),
      '--offset', String(toInt(query.offset, 0, 0, 10_000_000)),
    ]
    if (typeof query.order === 'string' && ['objective', 'created_at', 'iteration'].includes(query.order)) {
      args.push('--order', query.order)
    }
    if (query.iteration !== undefined && query.iteration !== null && query.iteration !== '') {
      args.push('--iteration', String(toInt(query.iteration, 0, 0, 999)))
    }
    if (typeof query.tool === 'string' && query.tool.trim().length > 0) {
      args.push('--tool', query.tool.trim().slice(0, 64))
    }
    if (query.minObjective !== undefined && query.minObjective !== null && query.minObjective !== '') {
      args.push('--min-objective', String(Number(query.minObjective)))
    }
    if (query.maxObjective !== undefined && query.maxObjective !== null && query.maxObjective !== '') {
      args.push('--max-objective', String(Number(query.maxObjective)))
    }
    if (query.errorsOnly === true) args.push('--errors-only')
    if (typeof query.fingerprint === 'string' && /^[A-Za-z0-9]{4,32}$/.test(query.fingerprint)) {
      args.push('--fingerprint', query.fingerprint)
    }
    if (typeof query.configHash === 'string' && /^[A-Za-z0-9._-]{4,64}$/.test(query.configHash)) {
      args.push('--config-hash', query.configHash)
    }
    const result = await runCommand(args, {
      cwd: this.paths.projectRoot,
      timeoutMs: 25_000,
      maxBytes: 4 * 1024 * 1024,
    })
    if (result.timedOut) throw httpError('台账查询超时', 504, 'LEDGER_TIMEOUT')
    if (result.code !== 0) {
      throw httpError(`台账查询失败: ${(result.stderr || result.stdout).slice(-800)}`, 500, 'LEDGER_FAILED')
    }
    try {
      return JSON.parse(result.stdout)
    } catch {
      throw httpError('台账查询返回了无法解析的 JSON', 500, 'LEDGER_BAD_OUTPUT')
    }
  }

  async scanRuns(force = false) {
    const now = Date.now()
    if (!force && this.listCache.value !== null && now - this.listCache.at < 1500
      && this.listCache.projectRoot === this.paths.projectRoot) {
      return this.listCache.value
    }
    let entries
    try {
      entries = await fsp.readdir(this.paths.runsDir, { withFileTypes: true })
    } catch {
      entries = []
    }
    const names = entries
      .filter(entry => entry.isDirectory() && !entry.name.startsWith('.'))
      .map(entry => entry.name)
    const infos = []
    for (const name of names) {
      if (!/^[A-Za-z0-9][A-Za-z0-9._-]{0,79}$/.test(name)) continue
      try {
        const info = await this.runInfo(name)
        if (info.status === 'unknown' && info.completedRounds === 0 && !info.hasSummary) continue
        infos.push(info)
      } catch { /* skip unreadable run */ }
    }
    infos.sort((a, b) => (b.updatedAt ?? 0) - (a.updatedAt ?? 0) || a.name.localeCompare(b.name))
    const value = infos.map(info => ({
      ...info,
      rounds: undefined,
      runDir: undefined,
    }))
    this.listCache = { at: now, value, projectRoot: this.paths.projectRoot }
    return value
  }
}
