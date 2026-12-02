import test from 'node:test'
import assert from 'node:assert/strict'
import { assertTrustedRequest } from '../lib/http.js'

function response() {
  return {
    status: null,
    body: null,
    writeHead(status) {
      this.status = status
    },
    end(body) {
      this.body = body ? JSON.parse(body) : null
    },
  }
}

function request(overrides = {}) {
  return {
    method: 'GET',
    url: '/dsh-step-plan/status',
    headers: {
      host: '127.0.0.1:49406',
      origin: 'http://127.0.0.1:49406',
    },
    socket: { remoteAddress: '127.0.0.1' },
    ...overrides,
  }
}

test('allows a same-origin loopback GET', () => {
  const res = response()
  assert.equal(assertTrustedRequest(request(), res, {}), true)
  assert.equal(res.status, null)
})

test('rejects cross-site requests', () => {
  const res = response()
  const req = request({ headers: { host: '127.0.0.1:49406', 'sec-fetch-site': 'cross-site' } })
  assert.equal(assertTrustedRequest(req, res, {}), false)
  assert.equal(res.status, 403)
})

test('rejects a write without origin or referer when host auth is absent', () => {
  const res = response()
  const req = request({ method: 'POST', headers: { host: '127.0.0.1:49406' } })
  assert.equal(assertTrustedRequest(req, res, {}), false)
  assert.equal(res.status, 403)
})

test('allows a same-origin JSON write', () => {
  const res = response()
  const req = request({
    method: 'POST',
    headers: {
      host: '127.0.0.1:49406',
      origin: 'http://127.0.0.1:49406',
      'content-type': 'application/json',
      'content-length': '2',
    },
  })
  assert.equal(assertTrustedRequest(req, res, {}), true)
})

test('rejects a simple cross-origin content type on writes', () => {
  const res = response()
  const req = request({
    method: 'POST',
    headers: {
      host: '127.0.0.1:49406',
      origin: 'http://127.0.0.1:49406',
      'content-type': 'text/plain',
      'content-length': '2',
    },
  })
  assert.equal(assertTrustedRequest(req, res, {}), false)
  assert.equal(res.status, 415)
})
