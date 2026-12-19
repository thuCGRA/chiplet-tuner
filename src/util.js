import { spawn } from 'node:child_process'
import fs from 'node:fs'
import fsp from 'node:fs/promises'
import net from 'node:net'
import os from 'node:os'
import path from 'node:path'

/** Error carrying an HTTP status for route handlers. */
export function httpError(message, status = 400, code = 'BAD_REQUEST') {
  const error = new Error(message)
  error.status = status
  error.code = code
  return error
}

export function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms))
}

/** Sleep in slices so a stop request can interrupt it. */
export async function interruptibleSleep(ms, isStopped) {
  const step = 500
  let waited = 0
  while (waited < ms) {
    if (isStopped()) return false
    await sleep(Math.min(step, ms - waited))
    waited += step
  }
  return !isStopped()
}

export async function exists(file) {
  try {
    await fsp.access(file)
    return true
  } catch {
    return false
  }
}

export async function statOrNull(file) {
  try {
    return await fsp.stat(file)
  } catch {
    return null
  }
}

export async function ensureDir(dir) {
  await fsp.mkdir(dir, { recursive: true })
}

export function safeRunName(name) {
  const value = String(name ?? '').trim()
  if (!/^[A-Za-z0-9][A-Za-z0-9._-]{0,79}$/.test(value)) {
    throw httpError(`非法的 run 名称: ${JSON.stringify(value)}`, 400, 'BAD_RUN_NAME')
  }
  return value
}

/** Resolve a project-relative path and refuse escapes above the project root. */
export function resolveRelative(root, relative, label = '路径') {
  const value = String(relative ?? '').trim()
  if (!value) throw httpError(`${label}不能为空`, 400, 'BAD_PATH')
  if (path.isAbsolute(value)) throw httpError(`${label}必须是相对项目根目录的路径: ${value}`, 400, 'BAD_PATH')
  const rootAbs = path.resolve(root)
  const abs = path.resolve(rootAbs, value)
  if (abs !== rootAbs && !abs.startsWith(rootAbs + path.sep)) {
    throw httpError(`${label}越出了项目根目录: ${value}`, 400, 'BAD_PATH')
  }
  return abs
}

export function toPosixRelative(root, abs) {
  return path.relative(root, abs).split(path.sep).join('/')
}

export class JsonCache {
  constructor() {
    this.entries = new Map()
  }

  async get(file) {
    const info = await statOrNull(file)
    if (info === null || !info.isFile()) {
      this.entries.delete(file)
      return null
    }
    const hit = this.entries.get(file)
    if (hit !== undefined && hit.mtimeMs === info.mtimeMs && hit.size === info.size) return hit.value
    let value = null
    try {
      value = JSON.parse(await fsp.readFile(file, 'utf8'))
    } catch {
      value = null
    }
    this.entries.set(file, { mtimeMs: info.mtimeMs, size: info.size, value })
    return value
  }

  clear() {
    this.entries.clear()
  }
}

function decodeBuffer(buffer) {
  if (buffer.length >= 2 && buffer[0] === 0xff && buffer[1] === 0xfe) {
    return new TextDecoder('utf-16le').decode(buffer.subarray(2))
  }
  if (buffer.length >= 2 && buffer[0] === 0xfe && buffer[1] === 0xff) {
    return new TextDecoder('utf-16be').decode(buffer.subarray(2))
  }
  if (buffer.length > 8) {
    let zeros = 0
    const sample = Math.min(buffer.length, 4096)
    for (let i = 1; i < sample; i += 2) if (buffer[i] === 0) zeros += 1
    if (zeros > sample / 4) return new TextDecoder('utf-16le').decode(buffer)
  }
  return new TextDecoder('utf-8').decode(buffer)
}

/** Read the final bytes of a text file, returning decoded lines and a truncation flag. */
export async function readTextTail(file, maxBytes = 128 * 1024) {
  const info = await statOrNull(file)
  if (info === null || !info.isFile()) return { text: '', truncated: false, size: 0, path: file }
  const start = Math.max(0, info.size - maxBytes)
  const length = info.size - start
  if (length <= 0) return { text: '', truncated: false, size: info.size, path: file }
  const handle = await fsp.open(file, 'r')
  try {
    const buffer = Buffer.alloc(Number(length))
    await handle.read(buffer, 0, buffer.length, start)
    let text = decodeBuffer(buffer)
    if (start > 0) {
      const newline = text.indexOf('\n')
      if (newline >= 0) text = text.slice(newline + 1)
    }
    return { text, truncated: start > 0, size: info.size, path: file }
  } finally {
    await handle.close()
  }
}

export async function readText(file, maxBytes = 512 * 1024) {
  const info = await statOrNull(file)
  if (info === null || !info.isFile()) return ''
  const handle = await fsp.open(file, 'r')
  try {
    const length = Math.min(info.size, maxBytes)
    const buffer = Buffer.alloc(Number(length))
    await handle.read(buffer, 0, buffer.length, 0)
    return decodeBuffer(buffer)
  } finally {
    await handle.close()
  }
}

function appendLimited(current, chunk, maxBytes) {
  const next = current + chunk
  if (next.length <= maxBytes) return next
  return next.slice(next.length - maxBytes)
}

/** Run one argv command, capture bounded output, and kill the tree on timeout. */
export function runCommand(argv, options = {}) {
  const {
    cwd,
    env = process.env,
    timeoutMs = 30_000,
    maxBytes = 2 * 1024 * 1024,
  } = options
  return new Promise((resolve) => {
    let child
    try {
      child = spawn(argv[0], argv.slice(1), {
        cwd,
        env,
        windowsHide: true,
        stdio: ['ignore', 'pipe', 'pipe'],
      })
    } catch (error) {
      resolve({ code: -1, stdout: '', stderr: String(error?.message ?? error), timedOut: false, error })
      return
    }
    let stdout = ''
    let stderr = ''
    let settled = false
    let timer
    const finish = (result) => {
      if (settled) return
      settled = true
      if (timer !== undefined) clearTimeout(timer)
      resolve(result)
    }
    child.stdout?.on('data', (chunk) => {
      stdout = appendLimited(stdout, chunk.toString('utf8'), maxBytes)
    })
    child.stderr?.on('data', (chunk) => {
      stderr = appendLimited(stderr, chunk.toString('utf8'), maxBytes)
    })
    child.on('error', (error) => {
      finish({ code: -1, stdout, stderr: `${stderr}${String(error?.message ?? error)}`, timedOut: false, error })
    })
    child.on('close', (code, signal) => {
      finish({ code: code ?? -1, stdout, stderr, timedOut: false, signal })
    })
    if (timeoutMs > 0) {
      timer = setTimeout(() => {
        try { killTree(child.pid) } catch { /* ignore */ }
        finish({ code: -1, stdout, stderr, timedOut: true })
      }, timeoutMs)
    }
  })
}

export function killTree(pid) {
  if (!pid) return
  if (process.platform === 'win32') {
    try {
      spawn('taskkill', ['/PID', String(pid), '/T', '/F'], { windowsHide: true, stdio: 'ignore' })
    } catch { /* ignore */ }
    return
  }
  try {
    process.kill(-pid, 'SIGKILL')
  } catch {
    try { process.kill(pid, 'SIGKILL') } catch { /* ignore */ }
  }
}

export function isPidAlive(pid) {
  if (!Number.isInteger(pid) || pid <= 0) return false
  try {
    process.kill(pid, 0)
    return true
  } catch (error) {
    return error?.code === 'EPERM'
  }
}

export function portListening(port, host = '127.0.0.1', timeoutMs = 700) {
  return new Promise((resolve) => {
    const socket = net.connect({ host, port })
    let settled = false
    const done = (value) => {
      if (settled) return
      settled = true
      socket.destroy()
      resolve(value)
    }
    socket.setTimeout(timeoutMs)
    socket.once('connect', () => done(true))
    socket.once('timeout', () => done(false))
    socket.once('error', () => done(false))
  })
}

const portPidCache = new Map()

/** Best-effort owner PID of a Windows TCP listener; cached for a few seconds. */
export async function findPortPid(port) {
  if (process.platform !== 'win32') return null
  const hit = portPidCache.get(port)
  if (hit !== undefined && Date.now() - hit.at < 5000) return hit.pid
  const result = await runCommand(['netstat', '-ano', '-p', 'TCP'], { timeoutMs: 8000, maxBytes: 2 * 1024 * 1024 })
  let pid = null
  for (const line of result.stdout.split(/\r?\n/)) {
    if (!line.includes(`:${port}`) || !/LISTENING/i.test(line)) continue
    const parts = line.trim().split(/\s+/)
    const candidate = Number(parts[parts.length - 1])
    if (Number.isInteger(candidate) && candidate > 0) {
      pid = candidate
      break
    }
  }
  portPidCache.set(port, { at: Date.now(), pid })
  return pid
}

export function homeDirectory() {
  return process.env.DSH_HOME || path.join(os.homedir(), '.dsh')
}

export function timestampSlug() {
  const now = new Date()
  const pad = (n) => String(n).padStart(2, '0')
  return `${String(now.getFullYear()).slice(2)}${pad(now.getMonth() + 1)}${pad(now.getDate())}_${pad(now.getHours())}${pad(now.getMinutes())}`
}

export function toBool(value, fallback = false) {
  if (typeof value === 'boolean') return value
  if (value === 'true' || value === 1 || value === '1') return true
  if (value === 'false' || value === 0 || value === '0') return false
  return fallback
}

export function toInt(value, fallback, min = -Infinity, max = Infinity) {
  const parsed = typeof value === 'number' ? value : Number.parseInt(String(value ?? ''), 10)
  if (!Number.isFinite(parsed)) return fallback
  return Math.min(max, Math.max(min, Math.trunc(parsed)))
}

export function toFloat(value, fallback, min = -Infinity, max = Infinity) {
  const parsed = typeof value === 'number' ? value : Number.parseFloat(String(value ?? ''))
  if (!Number.isFinite(parsed)) return fallback
  return Math.min(max, Math.max(min, parsed))
}
