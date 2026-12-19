import { loadSettings, mergeSettings, projectPaths, saveSettings } from './config.js'
import { checkEnvironment } from './env.js'
import { JobManager, ZigzagManager } from './jobs.js'
import { RunStore } from './runs.js'
import { httpError } from './util.js'

const ENV_CACHE_MS = 10_000

export class TunerService {
  constructor(ctx) {
    this.ctx = ctx
    this.settings = loadSettings()
    this.paths = projectPaths(this.settings)
    this.runs = new RunStore(this)
    this.jobs = new JobManager(this)
    this.zigzag = new ZigzagManager(this)
    this.envCache = { at: 0, value: null }
    this.startedAt = Date.now()
  }

  publicSettings() {
    return {
      ...this.settings,
      paths: {
        projectRoot: this.paths.projectRoot,
        runsDir: this.paths.runsDir,
        compassExe: this.paths.compassExe,
        zigzagPy: this.paths.zigzagPy,
        llmConfigAbs: this.paths.llmConfigAbs,
        settingsFile: this.paths.settingsFile,
        zigzagLog: this.paths.zigzagLog,
      },
    }
  }

  async envCheck(force = false) {
    const now = Date.now()
    if (!force && this.envCache.value !== null && now - this.envCache.at < ENV_CACHE_MS) {
      return this.envCache.value
    }
    const value = await checkEnvironment(this)
    this.envCache = { at: now, value }
    return value
  }

  async bootstrap() {
    const [env, zigzag, job] = await Promise.all([
      this.envCheck(false),
      this.zigzag.status(),
      this.jobs.snapshot(),
    ])
    return {
      settings: this.publicSettings(),
      env,
      zigzag,
      job,
      now: Date.now(),
      startedAt: this.startedAt,
    }
  }

  async status() {
    const [env, zigzag, job] = await Promise.all([
      this.envCheck(false),
      this.zigzag.status(),
      this.jobs.snapshot(),
    ])
    return { env, zigzag, job, now: Date.now() }
  }

  async updateSettings(patch) {
    const job = this.jobs.current
    if (job !== null && (job.status === 'running' || job.status === 'stopping')) {
      throw httpError('实验运行中不能改路径设置；先停止当前任务', 409, 'JOB_RUNNING')
    }
    const next = mergeSettings(this.settings, patch)
    await saveSettings(next)
    this.settings = next
    this.paths = projectPaths(next)
    this.runs.clear()
    this.envCache = { at: 0, value: null }
    return this.publicSettings()
  }

  async listRuns(force = false) {
    const runs = await this.runs.scanRuns(force)
    return { runs, projectRoot: this.paths.projectRoot, count: runs.length }
  }

  async getRun(name) {
    return this.runs.readRunDetail(name)
  }

  async getRound(name, iteration) {
    return this.runs.roundDetail(name, iteration)
  }

  async getLog(name, lines) {
    return this.runs.logTail(name, lines)
  }

  async compare(names) {
    return this.runs.compare(names)
  }

  async ledger(name, query) {
    return this.runs.ledger(name, query)
  }

  async startJob(spec) {
    return this.jobs.start(spec)
  }

  async stopJob() {
    return this.jobs.stop()
  }

  async jobSnapshot() {
    return this.jobs.snapshot()
  }

  async startZigzag() {
    const result = await this.zigzag.start()
    this.envCache = { at: 0, value: null }
    return result
  }

  async stopZigzag(force = false) {
    const result = await this.zigzag.stop(force)
    this.envCache = { at: 0, value: null }
    return result
  }

  dispose() {
    this.jobs.dispose()
    this.zigzag.dispose()
  }
}
