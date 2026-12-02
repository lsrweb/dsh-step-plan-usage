const MAX_BODY_BYTES = 16 * 1024

export function writeJson(res, status, body) {
  try {
    res.writeHead(status, {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
    })
    res.end(JSON.stringify(body))
  } catch {
    // The peer may already have closed the socket.
  }
}

export async function readJsonBody(req) {
  const chunks = []
  let size = 0
  for await (const chunk of req) {
    const buffer = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk)
    size += buffer.length
    if (size > MAX_BODY_BYTES) throw new TypeError('Request body is too large')
    chunks.push(buffer)
  }
  if (chunks.length === 0) return {}
  try {
    return JSON.parse(Buffer.concat(chunks).toString('utf8'))
  } catch {
    throw new TypeError('Request body must be valid JSON')
  }
}

function header(req, name) {
  const value = req?.headers?.[name.toLowerCase()]
  return Array.isArray(value) ? value[0] : value
}

function isLoopbackAddress(value) {
  const address = String(value || '').toLowerCase().replace(/^\[|\]$/g, '')
  return address === 'localhost'
    || address === '::1'
    || address.startsWith('127.')
    || address.startsWith('::ffff:127.')
}

function isLoopbackHostname(value) {
  const host = String(value || '').toLowerCase().replace(/^\[|\]$/g, '')
  if (host === 'localhost' || host === 'localhost.' || host === '::1') return true
  const parts = host.split('.')
  return parts.length === 4
    && parts[0] === '127'
    && parts.every((part) => /^\d{1,3}$/.test(part) && Number(part) <= 255)
}

function defaultPort(protocol) {
  if (protocol === 'https:') return '443'
  if (protocol === 'http:') return '80'
  return ''
}

function sameAuthority(url, hostHeader) {
  const raw = String(hostHeader || '').trim().toLowerCase()
  if (!raw) return false
  let hostname
  let port
  if (raw.startsWith('[')) {
    const end = raw.indexOf(']')
    if (end === -1) return false
    hostname = raw.slice(0, end + 1)
    port = raw.slice(end + 1).replace(/^:/, '')
  } else {
    const colon = raw.lastIndexOf(':')
    if (colon === -1) {
      hostname = raw
      port = ''
    } else {
      hostname = raw.slice(0, colon)
      port = raw.slice(colon + 1)
    }
  }
  const fallback = defaultPort(url.protocol)
  return String(url.hostname || '').toLowerCase() === hostname
    && (port || fallback) === (String(url.port || '') || fallback)
}

function optionalService(ctx, name) {
  try {
    const value = typeof ctx?.get === 'function' ? ctx.get(name) : undefined
    if (value) return value
  } catch {
    // Optional services are absent in some compositions.
  }
  try {
    return ctx?.[name]
  } catch {
    return undefined
  }
}

function hasBody(req) {
  const length = Number(header(req, 'content-length'))
  if (Number.isFinite(length) && length > 0) return true
  return Boolean(header(req, 'transfer-encoding'))
}

export function assertTrustedRequest(req, res, ctx) {
  const connection = optionalService(ctx, 'connection')
  let hostAuthAccepted = false
  if (connection && typeof connection.requestRejection === 'function') {
    let rejection
    try {
      rejection = connection.requestRejection(req)
    } catch {
      rejection = 403
    }
    if (rejection !== undefined) {
      writeJson(res, rejection === 401 ? 401 : 403, {
        ok: false,
        error: rejection === 401 ? 'Authentication required' : 'Forbidden',
      })
      return false
    }
    hostAuthAccepted = true
  }

  if (header(req, 'sec-fetch-site') === 'cross-site') {
    writeJson(res, 403, { ok: false, error: 'Forbidden' })
    return false
  }

  const loopback = isLoopbackAddress(req?.socket?.remoteAddress)
  if (!hostAuthAccepted && !loopback) {
    writeJson(res, 403, { ok: false, error: 'Forbidden' })
    return false
  }

  const host = loopback
    ? (header(req, 'x-forwarded-host') || header(req, 'host'))
    : header(req, 'host')
  const origin = header(req, 'origin')
  const referer = header(req, 'referer')
  for (const candidate of [origin, referer]) {
    if (!candidate) continue
    try {
      if (!sameAuthority(new URL(candidate), host)) {
        writeJson(res, 403, { ok: false, error: 'Forbidden' })
        return false
      }
    } catch {
      writeJson(res, 403, { ok: false, error: 'Forbidden' })
      return false
    }
  }

  const method = String(req?.method || 'GET').toUpperCase()
  const safeMethod = method === 'GET' || method === 'HEAD' || method === 'OPTIONS'
  if (!hostAuthAccepted && !safeMethod && !origin && !referer) {
    writeJson(res, 403, { ok: false, error: 'Forbidden' })
    return false
  }
  if (!safeMethod && hasBody(req)) {
    const contentType = String(header(req, 'content-type') || '').toLowerCase()
    if (!contentType.startsWith('application/json')) {
      writeJson(res, 415, { ok: false, error: 'Content-Type must be application/json' })
      return false
    }
  }
  return true
}
