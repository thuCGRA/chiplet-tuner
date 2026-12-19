import { spawn } from 'node:child_process'
import fs from 'node:fs'
import fsp from 'node:fs/promises'
import path from 'node:path'
import {
  ensureDir,
  exists,
  findPortPid,
  httpError,
  interruptibleSleep,
  isPidAlive,
  killTree,
  portListening,
  readTextTail,
  safeRunName,
  timestampSlug,
  toBool,
  toFloat,
  toInt,
} from './util.js'

const FIVE_ARMS = [
  { key: 'baseline', label: 'base（无工具）', dir: 'r10_baseline', tools: 'none' },
  { key: 'tool1', label: 'tool1（枚举）', dir: 'r10_tool1', tools: 'tool1' },
  { key: 'tool2', label: 'tool2（三轴模式搜索）', dir: 'r10_tool2', tools: 'tool2' },
  { key: 'tool3', label: 'tool3（五轴联合）', dir: 'r10_tool3', tools: 'tool3' },
  { key: 'mixed', label: 'mixed（决策层）', dir: 'r10_mixed', tools: 'tool1,tool2,tool3' },
]
const ARM_BY_KEY = new Map(FIVE_ARMS.map(arm => [arm.key, arm]))
const RESUME_LIMIT = 8
const RESUME_WAIT_MS = 20_000
const MAX_RING_LINES = 500

function asObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value) ? value : null
}

function normalizeTools(value) {
  const raw = String(value ?? 'none').trim()
  if (raw === '' || raw.toLowerCase() === 'none') return 'none'
  const seen = new Set()
  for (const part of raw.split(',')) {
    const token = part.trim().toLowerCase()
    if (!['tool1', 'tool2', 'tool3'].includes(token)) {
      throw httpError(`未知策略工具: ${part.trim()}`, 400, 'BAD_TOOLS')
    }
    seen.add(token)
  }
  return [...seen].sort().join(',')
}

function normalizeOutputDir(settings, value) {
  const rel = String(value ?? '').trim().replaceAll('\\', '/').replace(/\/+$/, '')
  if (!/^runs\/[A-Za-z0-9][A-Za-z0-9._-]{0,79}$/.test(rel)) {
    throw httpError(`输出目录必须形如 runs/<名称>: ${value ?? ''}`, 400, 'BAD_OUTPUT_DIR')
  }
  return rel
}

function normalizeOrder(value) {
  const raw = String(value ?? 'baseline,tool1,tool2,tool3,mixed')
  const keys = []
  for (const part of raw.split(',')) {
    let key = part.trim().toLowerCase()
    if (key === '' ) continue
    if (key === 'none' || key === 'base') key = 'baseline'
    if (!ARM_BY_KEY.has(key)) throw httpError(`未知五组名称: ${part.trim()}`, 400, 'BAD_ORDER')
    if (!keys.includes(key)) keys.push(key)
  }
  if (keys.length === 0) throw httpError('五组顺序不能为空', 400, 'BAD_ORDER')
  return keys
}

function normalizeSpec(settings, input) {
  const source = asObject(input) ?? {}
  const kind = source.kind === 'five' ? 'five' : 'single'
  const iterations = toInt(source.iterations, 10, 1, 999)
  const evaluationTimeoutS = source.evaluationTimeoutS == null || source.evaluationTimeoutS === ''
    ? null
    : toInt(source.evaluationTimeoutS, 1800, 30, 86_400)

  if (kind === 'five') {
    const order = normalizeOrder(source.order)
    const baseIterations = iterations
    let prefix = ''
    if (typeof source.outputPrefix === 'string' && source.outputPrefix.trim() !== '') {
      prefix = source.outputPrefix.trim()
      if (!/^[A-Za-z0-9][A-Za-z0-9._-]{0,40}$/.test(prefix)) {
        throw httpError('五组输出前缀只能包含字母、数字、点、下划线和短横线', 400, 'BAD_PREFIX')
      }
    }
    return {
      kind,
      iterations: baseIterations,
      order,
      outputPrefix: prefix,
      workload: 'mixed',
      dataset: 'sharegpt',
      computeScale: 512,
      taskType: 'mixed',
      simulator: 'compass',
      initialChipletType: 'balanced',
      tools: 'none',
      mockLlm: false,
      resume: false,
      llmConfig: settings.llmConfig,
      llmProfile: settings.llmProfile,
      llmTemperature: settings.llmTemperature,
      evaluationTimeoutS,
    }
  }

  const workload = ['chunked_prefill', 'decode', 'mixed', 'prefill'].includes(source.workload)
    ? source.workload
    : 'mixed'
  const dataset = ['govreport', 'sharegpt'].includes(source.dataset) ? source.dataset : 'sharegpt'
  const computeScale = [64, 512, 2048].includes(Number(source.computeScale))
    ? Number(source.computeScale)
    : 512
  const simulator = source.simulator === 'generic-files' ? 'generic-files' : 'compass'
  const initialChipletType = ['balanced', 'ws', 'os'].includes(source.initialChipletType)
    ? source.initialChipletType
    : 'balanced'
  const tools = normalizeTools(source.tools)
  const outputDir = normalizeOutputDir(
    settings,
    source.outputDir || `runs/gui_${tools === 'none' ? 'base' : tools.replaceAll(',', '-')}_${timestampSlug()}`,
  )
  return {
    kind,
    iterations,
    order: [],
    outputPrefix: '',
    workload,
    dataset,
    computeScale,
    taskType: String(source.taskType ?? workload).slice(0, 40) || workload,
    simulator,
    initialChipletType,
    tools,
    mockLlm: toBool(source.mockLlm, false),
    resume: toBool(source.resume, false),
    llmConfig: String(source.llmConfig ?? settings.llmConfig).trim() || settings.llmConfig,
    llmProfile: String(source.llmProfile ?? settings.llmProfile).trim() || settings.llmProfile,
    llmTemperature: toFloat(source.llmTemperature, settings.llmTemperature, 0, 2),
    evaluationTimeoutS,
    outputDir,
  }
}

function buildArmDirNames(spec) {
  if (spec.kind !== 'five') return [{ key: 'single', label: spec.outputDir, dirName: spec.outputDir.slice('runs/'.length), tools: spec.tools }]
  return spec.order.map((key) => {
    const arm = ARM_BY_KEY.get(key)
    let dirName
    if (spec.outputPrefix !== '') dirName = `${spec.outputPrefix}_${key}`
    else if (spec.iterations === 10) dirName = arm.dir
    else dirName = `gui5_i${spec.iterations}_${key}`
    return { key, label: arm.label, dirName, tools: arm.tools }
  })
}

export class JobManager {
  constructor(service) {
    this.service = service
    this.current = null
    this.child = null
    this.stopRequested = false
    this.ring = []
    this.lineBuffer = ''
    this.logStream = null
    this.persistTimer = null
    this.loadPersisted()
  }

  get settings() {
    return this.service.settings
  }

  get paths() {
    return this.service.paths
  }

  loadPersisted() {
    try {
      const raw = JSON.parse(fs.readFileSync(this.paths.jobFile, 'utf8'))
      const job = asObject(raw?.job)
      if (job === null) return
      if (job.status === 'running' || job.status === 'stopping') {
        job.status = 'interrupted'
        job.error = 'DSH 会话中断；本插件不再持有该进程，请确认日志后决定是否续跑。'
      }
      this.current = job
    } catch { /* no persisted job */ }
  }

  statusForRun(runName) {
    const job = this.current
    if (job === null) return null
    const arm = (job.arms ?? []).find(item => item.dirName === runName)
    if (arm === undefined) return null
    if (job.status === 'running' || job.status === 'stopping') return arm.status
    if (job.status === 'stopped' && arm.status === 'running') return 'stopped'
    return arm.status
  }

  appendText(text) {
    if (!text) return
    if (this.logStream !== null) {
      try { this.logStream.write(text) } catch { /* ignore */ }
    }
    this.lineBuffer += text
    const lines = this.lineBuffer.split(/\r?\n/)
    this.lineBuffer = lines.pop() ?? ''
    for (const line of lines) this.ring.push(line)
    if (this.ring.length > MAX_RING_LINES) this.ring.splice(0, this.ring.length - MAX_RING_LINES)
  }

  async persist(force = false) {
    const write = async () => {
      if (this.current === null) return
      try {
        await ensureDir(this.paths.dataDir)
        const payload = { job: this.current, updatedAt: new Date().toISOString() }
        await fsp.writeFile(this.paths.jobFile, `${JSON.stringify(payload, null, 2)}\n`, 'utf8')
      } catch { /* best effort */ }
    }
    if (force) {
      if (this.persistTimer !== null) {
        clearTimeout(this.persistTimer)
        this.persistTimer = null
      }
      await write()
      return
    }
    if (this.persistTimer !== null) return
    this.persistTimer = setTimeout(() => {
      this.persistTimer = null
      void write()
    }, 400)
    if (typeof this.persistTimer.unref === 'function') this.persistTimer.unref()
  }

  async snapshot() {
    const job = this.current
    if (job === null) return { job: null, progress: null, logTail: '', now: Date.now() }
    const arm = (job.arms ?? [])[job.currentArm ?? -1]
    let progress = null
    if (arm !== undefined) {
      try {
        progress = await this.service.runs.armProgress(arm.dirName)
      } catch { progress = null }
    }
    return {
      job: {
        id: job.id,
        kind: job.kind,
        status: job.status,
        spec: job.spec,
        arms: job.arms,
        currentArm: job.currentArm ?? -1,
        startedAt: job.startedAt,
        endedAt: job.endedAt,
        error: job.error ?? null,
        attempts: arm?.attempts ?? 0,
      },
      progress,
      logTail: this.ring.slice(-60).join('\n'),
      now: Date.now(),
    }
  }

  async preflight(spec, arms) {
    const paths = this.paths
    if (!(await exists(paths.pythonPath))) {
      throw httpError(`Python 不存在: ${paths.pythonPath}`, 400, 'PYTHON_MISSING')
    }
    if (!(await exists(paths.mainPy))) {
      throw httpError(`main.py 不存在: ${paths.mainPy}`, 400, 'MAIN_MISSING')
    }
    const runnable = arms.filter(arm => arm.status !== 'skipped')
    if (runnable.length === 0) return
    const env = await this.service.envCheck(false)
    const deps = env.checks.find(item => item.id === 'deps')
    if (deps !== undefined && deps.status === 'fail') {
      throw httpError(`项目 Python 缺少依赖: ${deps.detail}${deps.hint ? `。${deps.hint}` : ''}`, 409, 'DEPS_MISSING')
    }
    if (runnable.some(arm => arm.tools.includes('tool3'))) {
      const optuna = env.checks.find(item => item.id === 'optuna')
      if (optuna === undefined || optuna.status !== 'ok') {
        throw httpError('tool3 / mixed 需要 optuna，但当前项目 Python 里没有安装；先 pip install optuna，或改用 tool1 / tool2 / none', 409, 'OPTUNA_MISSING')
      }
      const python = env.checks.find(item => item.id === 'python')
      if (python !== undefined && python.status === 'fail') {
        throw httpError(`项目 Python 不可用: ${python.detail}`, 409, 'PYTHON_UNUSABLE')
      }
    }
    if (spec.simulator === 'compass' && !(await portListening(18888))) {
      throw httpError('ZigZag 未在 127.0.0.1:18888 监听；先在“运行”页启动 ZigZag 服务', 409, 'ZIGZAG_OFFLINE')
    }
    if (!spec.mockLlm) {
      const configAbs = path.isAbsolute(spec.llmConfig) ? spec.llmConfig : path.join(paths.projectRoot, spec.llmConfig)
      if (!(await exists(configAbs))) {
        throw httpError(`LLM 配置不存在: ${configAbs}（或勾选“Mock LLM”）`, 400, 'LLM_CONFIG_MISSING')
      }
    }
    for (const arm of runnable) {
      const dir = path.join(paths.runsDir, arm.dirName)
      const summary = path.join(dir, 'tuning_summary.json')
      const checkpoint = path.join(dir, 'langgraph_checkpoints.sqlite')
      if (spec.resume) {
        if (!(await exists(checkpoint))) {
          throw httpError(`续跑需要 ${spec.outputDir ?? arm.dirName} 下已有 langgraph_checkpoints.sqlite`, 400, 'NO_CHECKPOINT')
        }
      } else if (await exists(summary)) {
        throw httpError(`输出目录已有 tuning_summary.json: runs/${arm.dirName}；换一个目录，或勾选续跑`, 409, 'OUTPUT_EXISTS')
      }
    }
  }

  buildArgv(spec, arm, resume) {
    const paths = this.paths
    const argv = [
      this.settings.pythonPath,
      '-X', 'utf8', 'main.py',
      '--iterations', String(spec.iterations),
      '--output-dir', `runs/${arm.dirName}`,
      '--task-type', spec.taskType,
      '--workload', spec.workload,
      '--dataset', spec.dataset,
      '--compute-scale', String(spec.computeScale),
      '--simulator', spec.simulator,
      '--compass-root', paths.compassRoot,
      '--embedding-model', 'hashing',
      '--top-k', '5',
      '--initial-chiplet-type', spec.initialChipletType,
      '--llm-temperature', String(spec.llmTemperature),
      '--strategy-tools', arm.tools,
    ]
    if (!spec.mockLlm) {
      argv.push('--llm-config', path.isAbsolute(spec.llmConfig) ? spec.llmConfig : path.join(paths.projectRoot, spec.llmConfig))
      argv.push('--llm-profile', spec.llmProfile)
    }
    if (spec.evaluationTimeoutS != null) argv.push('--evaluation-timeout-s', String(spec.evaluationTimeoutS))
    if (resume) argv.push('--resume')
    return argv
  }

  childEnvironment() {
    return {
      ...process.env,
      PYTHONPATH: this.paths.projectRoot,
      PYTHONIOENCODING: 'utf-8',
      PYTHONUTF8: '1',
    }
  }

  async runArm(arm) {
    const dir = path.join(this.paths.runsDir, arm.dirName)
    await ensureDir(dir)
    const logPath = path.join(this.paths.runsDir, `${arm.dirName}.run.log`)
    this.logStream = fs.createWriteStream(logPath, { flags: 'a' })
    arm.status = 'running'
    arm.startedAt = Date.now()
    arm.attempts = 0
    arm.error = null
    this.appendText(`\n===== ${new Date().toISOString()} ${arm.label} -> runs/${arm.dirName} =====\n`)

    const checkpoint = path.join(dir, 'langgraph_checkpoints.sqlite')
    const summary = path.join(dir, 'tuning_summary.json')
    let resumeFirst = await exists(checkpoint)
    if (resumeFirst) this.appendText('[chiplet-tuner] 检测到 checkpoint，优先续跑\n')

    try {
      for (let attempt = 0; attempt <= RESUME_LIMIT; attempt += 1) {
        if (this.stopRequested) {
          arm.status = 'stopped'
          return
        }
        arm.attempts = attempt + 1
        const useResume = resumeFirst || attempt > 0
        const argv = this.buildArgv(this.current.spec, arm, useResume)
        try {
          await fsp.writeFile(
            path.join(dir, 'cmd.txt'),
            `${argv[0]} ${argv.slice(1).join(' ')}\n`,
            'utf8',
          )
        } catch { /* informational */ }
        if (attempt > 0) this.appendText(`[chiplet-tuner] 自动续跑第 ${attempt} 次\n`)
        this.appendText(`[chiplet-tuner] ${argv.slice(2).join(' ')}\n`)
        const result = await this.spawnArmProcess(arm, argv)
        arm.exitCode = result.code
        if (await exists(summary)) {
          arm.status = 'done'
          this.appendText(`[chiplet-tuner] ${arm.label} 完成（exit ${result.code}）\n`)
          return
        }
        if (this.stopRequested) {
          arm.status = 'stopped'
          return
        }
        if (result.spawnError) {
          arm.status = 'failed'
          arm.error = `无法启动进程: ${result.spawnError}`
          this.appendText(`[chiplet-tuner] ${arm.error}\n`)
          return
        }
        if (!(await exists(checkpoint))) {
          arm.status = 'failed'
          arm.error = `退出码 ${result.code}，且没有生成 checkpoint`
          this.appendText(`[chiplet-tuner] ${arm.error}\n`)
          return
        }
        if (attempt >= RESUME_LIMIT) {
          arm.status = 'failed'
          arm.error = `自动续跑 ${RESUME_LIMIT} 次仍未生成 tuning_summary.json`
          this.appendText(`[chiplet-tuner] ${arm.error}\n`)
          return
        }
        this.appendText(`[chiplet-tuner] 退出码 ${result.code} 但无 summary；${RESUME_WAIT_MS / 1000}s 后续跑\n`)
        const keepGoing = await interruptibleSleep(RESUME_WAIT_MS, () => this.stopRequested)
        if (!keepGoing) {
          arm.status = 'stopped'
          return
        }
      }
      arm.status = 'failed'
      arm.error = '超过自动续跑上限'
    } finally {
      arm.endedAt = Date.now()
      if (this.logStream !== null) {
        try { this.logStream.end() } catch { /* ignore */ }
        this.logStream = null
      }
    }
  }

  spawnArmProcess(arm, argv) {
    return new Promise((resolve) => {
      let child
      try {
        child = spawn(argv[0], argv.slice(1), {
          cwd: this.paths.projectRoot,
          env: this.childEnvironment(),
          windowsHide: true,
          detached: process.platform !== 'win32',
          stdio: ['ignore', 'pipe', 'pipe'],
        })
      } catch (error) {
        resolve({ code: -1, signal: null, spawnError: String(error?.message ?? error) })
        return
      }
      arm.pid = child.pid ?? null
      this.child = child
      let settled = false
      const finish = (result) => {
        if (settled) return
        settled = true
        if (this.child === child) this.child = null
        resolve(result)
      }
      child.stdout?.on('data', (chunk) => this.appendText(chunk.toString('utf8')))
      child.stderr?.on('data', (chunk) => this.appendText(chunk.toString('utf8')))
      child.on('error', (error) => finish({ code: -1, signal: null, spawnError: String(error?.message ?? error) }))
      child.on('close', (code, signal) => finish({ code: code ?? -1, signal, spawnError: null }))
    })
  }

  async start(input) {
    if (this.current !== null && (this.current.status === 'running' || this.current.status === 'stopping')) {
      throw httpError('已有实验在运行；先停止它，或等它结束', 409, 'JOB_RUNNING')
    }
    const spec = normalizeSpec(this.settings, input)
    const armSeeds = buildArmDirNames(spec)
    const arms = []
    for (const seed of armSeeds) {
      const arm = {
        key: seed.key,
        label: seed.label,
        dirName: safeRunName(seed.dirName),
        tools: seed.tools,
        status: 'pending',
        attempts: 0,
        pid: null,
        exitCode: null,
        error: null,
        startedAt: null,
        endedAt: null,
      }
      if (await exists(path.join(this.paths.runsDir, arm.dirName, 'tuning_summary.json'))) {
        arm.status = 'skipped'
        arm.error = '已有 tuning_summary.json，跳过'
      }
      arms.push(arm)
    }
    await this.preflight(spec, arms)
    const job = {
      id: `job-${Date.now().toString(36)}`,
      kind: spec.kind,
      spec,
      arms,
      currentArm: -1,
      status: 'running',
      startedAt: Date.now(),
      endedAt: null,
      error: null,
    }
    this.current = job
    this.stopRequested = false
    this.ring = []
    this.lineBuffer = ''
    await this.persist(true)
    void this.runLoop()
    return this.snapshot()
  }

  async runLoop() {
    const job = this.current
    if (job === null) return
    try {
      for (let index = 0; index < job.arms.length; index += 1) {
        const arm = job.arms[index]
        job.currentArm = index
        await this.persist()
        if (this.stopRequested) {
          if (arm.status === 'pending') arm.status = 'stopped'
          continue
        }
        if (arm.status === 'skipped') continue
        await this.runArm(arm)
        if (this.stopRequested) {
          for (let rest = index + 1; rest < job.arms.length; rest += 1) {
            if (job.arms[rest].status === 'pending') job.arms[rest].status = 'stopped'
          }
          break
        }
      }
      const failed = job.arms.some(arm => arm.status === 'failed')
      job.status = this.stopRequested ? 'stopped' : (failed ? 'failed' : 'done')
    } catch (error) {
      job.status = 'failed'
      job.error = String(error?.message ?? error)
    } finally {
      job.endedAt = Date.now()
      job.currentArm = job.arms.length - 1
      this.child = null
      await this.persist(true)
    }
  }

  async stop() {
    const job = this.current
    if (job === null || (job.status !== 'running' && job.status !== 'stopping')) {
      return this.snapshot()
    }
    this.stopRequested = true
    job.status = 'stopping'
    await this.persist()
    const child = this.child
    if (child !== null && child.pid) killTree(child.pid)
    return this.snapshot()
  }

  dispose() {
    this.stopRequested = true
    const child = this.child
    if (child !== null && child.pid) {
      try { killTree(child.pid) } catch { /* ignore */ }
    }
    if (this.logStream !== null) {
      try { this.logStream.end() } catch { /* ignore */ }
      this.logStream = null
    }
  }
}

export class ZigzagManager {
  constructor(service) {
    this.service = service
    this.child = null
    this.pid = null
    this.logStream = null
  }

  get settings() {
    return this.service.settings
  }

  get paths() {
    return this.service.paths
  }

  async status() {
    const listening = await portListening(18888)
    let managedPid = this.pid !== null && isPidAlive(this.pid) ? this.pid : null
    if (managedPid === null) this.pid = null
    let externalPid = null
    if (listening && managedPid === null) {
      externalPid = await findPortPid(18888)
    }
    return {
      port: 18888,
      listening,
      pid: managedPid ?? externalPid ?? null,
      managed: managedPid !== null,
      log: this.paths.zigzagLog,
      script: this.paths.zigzagPy,
    }
  }

  async start() {
    const current = await this.status()
    if (current.listening) {
      throw httpError('ZigZag 已在 127.0.0.1:18888 监听', 409, 'ZIGZAG_ALREADY')
    }
    if (!(await exists(this.paths.pythonPath))) {
      throw httpError(`Python 不存在: ${this.paths.pythonPath}`, 400, 'PYTHON_MISSING')
    }
    if (!(await exists(this.paths.zigzagPy))) {
      throw httpError(`ZigZag 脚本不存在: ${this.paths.zigzagPy}`, 400, 'ZIGZAG_SCRIPT_MISSING')
    }
    await ensureDir(this.paths.dataDir)
    this.logStream = fs.createWriteStream(this.paths.zigzagLog, { flags: 'a' })
    this.logStream.write(`\n===== ${new Date().toISOString()} start ZigZag =====\n`)
    let child
    try {
      child = spawn(this.paths.pythonPath, ['-X', 'utf8', this.paths.zigzagPy], {
        cwd: this.paths.projectRoot,
        env: {
          ...process.env,
          PYTHONPATH: this.paths.projectRoot,
          PYTHONIOENCODING: 'utf-8',
          PYTHONUTF8: '1',
        },
        windowsHide: true,
        detached: process.platform !== 'win32',
        stdio: ['ignore', 'pipe', 'pipe'],
      })
    } catch (error) {
      this.logStream?.end()
      this.logStream = null
      throw httpError(`无法启动 ZigZag: ${String(error?.message ?? error)}`, 500, 'ZIGZAG_SPAWN_FAILED')
    }
    this.child = child
    this.pid = child.pid ?? null
    let exited = null
    child.stdout?.on('data', chunk => this.logStream?.write(chunk))
    child.stderr?.on('data', chunk => this.logStream?.write(chunk))
    child.on('error', (error) => { exited = { code: -1, error: String(error?.message ?? error) } })
    child.on('close', (code, signal) => { exited = { code: code ?? -1, signal } })

    const deadline = Date.now() + 30_000
    while (Date.now() < deadline) {
      if (exited !== null) break
      if (await portListening(18888)) break
      await new Promise(resolve => setTimeout(resolve, 500))
    }
    const listening = await portListening(18888)
    if (!listening) {
      if (this.pid !== null) killTree(this.pid)
      this.pid = null
      this.child = null
      this.logStream?.end()
      this.logStream = null
      const tail = await readTextTail(this.paths.zigzagLog, 16 * 1024)
      throw httpError(`ZigZag 启动后 30 秒内未监听 18888${exited !== null ? `（进程已退出，code ${exited.code}）` : ''}。日志尾部：${tail.text.slice(-1200)}`, 500, 'ZIGZAG_START_FAILED')
    }
    return this.status()
  }

  async stop(force = false) {
    const current = await this.status()
    if (!current.listening) return current
    if (current.managed && this.pid !== null) {
      killTree(this.pid)
    } else if (force && current.pid !== null) {
      killTree(current.pid)
    } else {
      throw httpError('这个 ZigZag 是外部启动的；请到它的终端里停止，或使用强制停止', 409, 'ZIGZAG_EXTERNAL')
    }
    const deadline = Date.now() + 10_000
    while (Date.now() < deadline) {
      if (!(await portListening(18888))) break
      await new Promise(resolve => setTimeout(resolve, 400))
    }
    if (this.pid !== null) {
      const pid = this.pid
      this.pid = null
      this.child = null
      if (isPidAlive(pid)) killTree(pid)
    }
    if (this.logStream !== null) {
      this.logStream.end()
      this.logStream = null
    }
    return this.status()
  }

  dispose() {
    if (this.pid !== null) {
      try { killTree(this.pid) } catch { /* ignore */ }
      this.pid = null
    }
    if (this.logStream !== null) {
      try { this.logStream.end() } catch { /* ignore */ }
      this.logStream = null
    }
  }
}
