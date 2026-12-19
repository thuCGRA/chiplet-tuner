import { httpError } from './util.js'

const PREFIX = '/chiplet-tuner/api'
const MAX_BODY_BYTES = 512 * 1024

function sendJson(res, status, payload) {
  const body = JSON.stringify(payload)
  res.writeHead(status, {
    'content-type': 'application/json; charset=utf-8',
    'cache-control': 'no-store',
    'content-length': Buffer.byteLength(body),
  })
  res.end(body)
}

function ok(res, data) {
  sendJson(res, 200, { ok: true, data })
}

function fail(res, error) {
  const status = Number.isInteger(error?.status) ? error.status : 500
  sendJson(res, status, {
    ok: false,
    error: {
      code: typeof error?.code === 'string' ? error.code : 'INTERNAL',
      message: String(error?.message ?? error),
    },
  })
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = []
    let size = 0
    req.on('data', (chunk) => {
      size += chunk.length
      if (size > MAX_BODY_BYTES) {
        reject(httpError('请求体过大', 413, 'BODY_TOO_LARGE'))
        req.destroy()
        return
      }
      chunks.push(chunk)
    })
    req.on('end', () => {
      if (chunks.length === 0) {
        resolve({})
        return
      }
      try {
        const text = Buffer.concat(chunks).toString('utf8')
        resolve(text.trim() === '' ? {} : JSON.parse(text))
      } catch {
        reject(httpError('请求体不是合法 JSON', 400, 'BAD_JSON'))
      }
    })
    req.on('error', reject)
  })
}

function partsOf(pathname) {
  const rel = pathname.startsWith(PREFIX) ? pathname.slice(PREFIX.length) : ''
  return rel.split('/').filter(segment => segment.length > 0).map(decodeURIComponent)
}

function queryInteger(search, key, fallback) {
  const raw = search.get(key)
  if (raw === null || raw === '') return fallback
  const value = Number.parseInt(raw, 10)
  return Number.isFinite(value) ? value : fallback
}

async function dispatch(ctx, service, req, res, url) {
  const parts = partsOf(url.pathname)
  const method = req.method ?? 'GET'
  const search = url.searchParams

  if (method === 'GET' && parts.length === 1 && parts[0] === 'ping') {
    ok(res, { pong: true, now: Date.now() })
    return
  }
  if (method === 'GET' && parts.length === 1 && parts[0] === 'bootstrap') {
    ok(res, await service.bootstrap())
    return
  }
  if (method === 'GET' && parts.length === 1 && parts[0] === 'status') {
    ok(res, await service.status())
    return
  }
  if (method === 'GET' && parts.length === 1 && parts[0] === 'env') {
    ok(res, await service.envCheck(search.get('refresh') === '1'))
    return
  }
  if (method === 'GET' && parts.length === 1 && parts[0] === 'runs') {
    ok(res, await service.listRuns(search.get('refresh') === '1'))
    return
  }
  if (method === 'GET' && parts.length === 2 && parts[0] === 'runs') {
    ok(res, await service.getRun(parts[1]))
    return
  }
  if (method === 'GET' && parts.length === 4 && parts[0] === 'runs' && parts[2] === 'rounds') {
    ok(res, await service.getRound(parts[1], queryInteger(search, 'iteration', Number.parseInt(parts[3], 10))))
    return
  }
  if (method === 'GET' && parts.length === 3 && parts[0] === 'runs' && parts[2] === 'log') {
    ok(res, await service.getLog(parts[1], queryInteger(search, 'lines', 200)))
    return
  }
  if (method === 'GET' && parts.length === 1 && parts[0] === 'compare') {
    const names = String(search.get('runs') ?? '').split(',').map(name => name.trim()).filter(Boolean)
    ok(res, await service.compare(names))
    return
  }
  if (method === 'GET' && parts.length === 1 && parts[0] === 'ledger') {
    ok(res, await service.ledger(String(search.get('run') ?? ''), {
      mode: search.get('mode') ?? 'list',
      limit: queryInteger(search, 'limit', 100),
      offset: queryInteger(search, 'offset', 0),
      order: search.get('order') ?? 'objective',
      iteration: search.get('iteration'),
      tool: search.get('tool') ?? '',
      minObjective: search.get('minObjective'),
      maxObjective: search.get('maxObjective'),
      errorsOnly: search.get('errorsOnly') === '1',
      fingerprint: search.get('fingerprint') ?? '',
      configHash: search.get('configHash') ?? '',
    }))
    return
  }
  if (method === 'GET' && parts.length === 1 && parts[0] === 'settings') {
    ok(res, service.publicSettings())
    return
  }
  if (method === 'POST' && parts.length === 1 && parts[0] === 'settings') {
    const body = await readBody(req)
    ok(res, await service.updateSettings(body))
    return
  }
  if (method === 'POST' && parts.length === 1 && parts[0] === 'jobs') {
    const body = await readBody(req)
    const spec = body.spec !== null && typeof body.spec === 'object' ? body.spec : body
    ok(res, await service.startJob({ ...spec, kind: body.kind ?? spec.kind }))
    return
  }
  if (method === 'POST' && parts.length === 2 && parts[0] === 'jobs' && parts[1] === 'stop') {
    ok(res, await service.stopJob())
    return
  }
  if (method === 'POST' && parts.length === 2 && parts[0] === 'zigzag' && parts[1] === 'start') {
    ok(res, await service.startZigzag())
    return
  }
  if (method === 'POST' && parts.length === 2 && parts[0] === 'zigzag' && parts[1] === 'stop') {
    const body = await readBody(req)
    ok(res, await service.stopZigzag(body.force === true || search.get('force') === '1'))
    return
  }
  throw httpError(`未知接口: ${method} ${url.pathname}`, 404, 'NOT_FOUND')
}

async function handle(ctx, service, req, res) {
  const url = new URL(req.url ?? '/', 'http://127.0.0.1')
  if (!url.pathname.startsWith(PREFIX)) {
    throw httpError('未知接口', 404, 'NOT_FOUND')
  }
  const connection = ctx.get('connection')
  if (connection !== null && connection !== undefined && typeof connection.requestRejection === 'function') {
    let rejection
    try {
      rejection = connection.requestRejection({ headers: req.headers })
    } catch {
      rejection = 403
    }
    if (rejection) {
      sendJson(res, rejection, {
        ok: false,
        error: { code: 'UNAUTHORIZED', message: '请求未通过浏览器鉴权' },
      })
      return
    }
  }
  const method = req.method ?? 'GET'
  if (method !== 'GET' && method !== 'POST' && method !== 'HEAD') {
    sendJson(res, 405, { ok: false, error: { code: 'METHOD_NOT_ALLOWED', message: '只支持 GET/POST' } })
    return
  }
  try {
    await dispatch(ctx, service, req, res, url)
  } catch (error) {
    if (!res.headersSent) fail(res, error)
    else res.destroy()
  }
}

export function registerRoutes(webServer, ctx, service) {
  const handler = (req, res) => {
    void handle(ctx, service, req, res)
  }
  return webServer.register({ kind: 'prefix', path: PREFIX, handler })
}
