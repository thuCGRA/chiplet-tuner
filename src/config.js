import fs from 'node:fs'
import fsp from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { homeDirectory, httpError, toFloat, toInt } from './util.js'

// First-run suggestions only. Saved settings take precedence on each host.
export const DEFAULT_PROJECT_ROOT = path.join(os.homedir(), 'experiments', 'cube_v4')
export const DEFAULT_PYTHON = path.join(os.homedir(), '.venvs', 'chiplet-tuner', 'Scripts', 'python.exe')

export const DEFAULT_SETTINGS = Object.freeze({
  projectRoot: DEFAULT_PROJECT_ROOT,
  pythonPath: DEFAULT_PYTHON,
  llmConfig: 'key.example.json',
  llmProfile: 'example-profile',
  llmTemperature: 0.2,
  pollMs: 2500,
})

export function settingsFile() {
  return path.join(homeDirectory(), 'chiplet-tuner', 'settings.json')
}

function sanitize(input, base = DEFAULT_SETTINGS) {
  const source = input !== null && typeof input === 'object' ? input : {}
  const pick = (key) => (Object.hasOwn(source, key) ? source[key] : base[key])
  const projectRoot = String(pick('projectRoot') ?? '').trim() || base.projectRoot
  if (!path.isAbsolute(projectRoot)) {
    throw httpError(`项目根目录必须是绝对路径: ${projectRoot}`, 400, 'BAD_PROJECT_ROOT')
  }
  const pythonPath = String(pick('pythonPath') ?? '').trim() || base.pythonPath
  if (!path.isAbsolute(pythonPath)) {
    throw httpError(`Python 路径必须是绝对路径: ${pythonPath}`, 400, 'BAD_PYTHON_PATH')
  }
  const llmConfig = String(pick('llmConfig') ?? '').trim() || base.llmConfig
  const llmProfile = String(pick('llmProfile') ?? '').trim() || base.llmProfile
  return {
    projectRoot,
    pythonPath,
    llmConfig,
    llmProfile,
    llmTemperature: toFloat(pick('llmTemperature'), base.llmTemperature, 0, 2),
    pollMs: toInt(pick('pollMs'), base.pollMs, 1000, 10_000),
  }
}

export function loadSettings() {
  const file = settingsFile()
  try {
    const raw = fs.readFileSync(file, 'utf8')
    return sanitize(JSON.parse(raw))
  } catch {
    return sanitize({})
  }
}

export async function saveSettings(settings) {
  const file = settingsFile()
  await fsp.mkdir(path.dirname(file), { recursive: true })
  const temp = `${file}.${process.pid}.tmp`
  await fsp.writeFile(temp, `${JSON.stringify(settings, null, 2)}\n`, 'utf8')
  await fsp.rename(temp, file)
  return settings
}

export function mergeSettings(current, patch) {
  const source = patch !== null && typeof patch === 'object' ? patch : {}
  const merged = { ...current }
  for (const key of Object.keys(DEFAULT_SETTINGS)) {
    if (Object.hasOwn(source, key)) merged[key] = source[key]
  }
  return sanitize(merged, current)
}

/** Derived absolute paths for one settings object. */
export function projectPaths(settings) {
  const projectRoot = path.resolve(settings.projectRoot)
  const runsDir = path.join(projectRoot, 'runs')
  const dataDir = path.join(runsDir, '.chiplet-tuner')
  return {
    projectRoot,
    runsDir,
    dataDir,
    pythonPath: settings.pythonPath,
    mainPy: path.join(projectRoot, 'main.py'),
    compassRoot: path.join(projectRoot, 'Compass'),
    compassExe: path.join(projectRoot, 'Compass', 'build', 'compass.exe'),
    zigzagPy: path.join(projectRoot, 'Compass', 'zigzag_call', 'zigzag_call.py'),
    llmConfigAbs: path.isAbsolute(settings.llmConfig)
      ? settings.llmConfig
      : path.join(projectRoot, settings.llmConfig),
    jobFile: path.join(dataDir, 'job.json'),
    settingsFile: settingsFile(),
    zigzagLog: path.join(dataDir, 'zigzag.log'),
  }
}
