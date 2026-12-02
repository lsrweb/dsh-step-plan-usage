import test from 'node:test'
import assert from 'node:assert/strict'
import {
  StepPlanApiError,
  fetchStepPlanUsage,
  formatUsageText,
  normalizeUsage,
} from '../lib/usage.js'

const sample = {
  schema_version: 1,
  observed_at_ms: 1767196800000,
  scope: 'personal_account',
  account: { id: '123456789012345678' },
  plan: {
    state: 'known',
    family: 'token',
    name: 'Token-Plus-月付-官方原价',
    subscription: {
      id: '123456',
      expires_at_ms: 1769875200000,
    },
  },
  quota: {
    state: 'known',
    allowed: true,
    reason: null,
    windows: [],
    credit_buckets: [{
      type: 'subscription',
      total: '1600000000',
      remaining: '983000000',
      used_percent: 38.5625,
      resets_at_ms: null,
      expires_at_ms: 1769875200000,
    }],
  },
}

test('normalizes the documented Step Plan response', () => {
  const usage = normalizeUsage(sample, 1234)
  assert.equal(usage.plan.name, 'Token-Plus-月付-官方原价')
  assert.equal(usage.summary.total, '1600000000')
  assert.equal(usage.summary.remaining, '983000000')
  assert.equal(usage.summary.used, '617000000')
  assert.equal(usage.summary.usedPercent, 38.56)
  assert.equal(usage.summary.remainingPercent, 61.44)
  assert.equal(usage.quota.creditBuckets[0].usedPercent, 38.5625)
  assert.equal(usage.observedAtMs, 1767196800000)
  assert.equal(usage.fetchedAtMs, 1234)
})

test('aggregates multiple credit buckets without losing integer precision', () => {
  const usage = normalizeUsage({
    ...sample,
    quota: {
      ...sample.quota,
      credit_buckets: [
        { type: 'subscription', total: '9007199254740993', remaining: '5000000000000000' },
        { type: 'bonus', total: '1000000000000000', remaining: '250000000000000' },
      ],
    },
  })
  assert.equal(usage.summary.total, '10007199254740993')
  assert.equal(usage.summary.remaining, '5250000000000000')
  assert.equal(usage.summary.bucketCount, 2)
})

test('handles a zero total and missing optional timestamps', () => {
  const usage = normalizeUsage({
    plan: {},
    quota: {
      allowed: false,
      reason: 'no_subscription',
      credit_buckets: [{ type: 'subscription', total: '0', remaining: '0' }],
    },
  }, 99)
  assert.equal(usage.summary.remainingPercent, null)
  assert.equal(usage.plan.expiresAtMs, null)
  assert.equal(usage.observedAtMs, 99)
  assert.equal(usage.quota.allowed, false)
})

test('distinguishes an empty bucket list from a real zero balance', () => {
  const usage = normalizeUsage({
    plan: { name: 'Empty plan' },
    quota: { allowed: true, credit_buckets: [] },
  })
  assert.equal(usage.summary.bucketCount, 0)
  assert.equal(usage.summary.total, null)
  assert.equal(usage.summary.remaining, null)
  assert.match(formatUsageText(usage), /接口未返回 Credit 额度桶/)
  assert.doesNotMatch(formatUsageText(usage), /剩余: 0 \/ 0/)
})

test('formats a concise human-readable quota report', () => {
  const text = formatUsageText(normalizeUsage(sample))
  assert.match(text, /剩余: 983,000,000 \/ 1,600,000,000 Credit/)
  assert.match(text, /61\.4%/)
  assert.match(text, /Token-Plus-月付-官方原价/)
  assert.match(formatUsageText(normalizeUsage(sample), 'en-US'), /Remaining: 983,000,000/)
})

test('fetches the documented endpoint with bearer authentication', async (t) => {
  t.mock.method(globalThis, 'fetch', async (url, options) => {
    assert.equal(url, 'https://api.stepfun.com/step_plan/v1/usage')
    assert.equal(options.headers.Authorization, 'Bearer sk-test')
    return new Response(JSON.stringify(sample), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    })
  })
  const usage = await fetchStepPlanUsage({ apiKey: 'sk-test' })
  assert.equal(usage.summary.remaining, '983000000')
})

test('returns a safe unauthorized error without echoing the key', async (t) => {
  t.mock.method(globalThis, 'fetch', async () => new Response(
    JSON.stringify({ error: { message: 'invalid sk-secret' } }),
    { status: 401 },
  ))
  await assert.rejects(
    fetchStepPlanUsage({ apiKey: 'sk-secret' }),
    (error) => {
      assert.ok(error instanceof StepPlanApiError)
      assert.equal(error.code, 'UNAUTHORIZED')
      assert.doesNotMatch(error.message, /sk-secret/)
      return true
    },
  )
})

test('rejects malformed success responses', async (t) => {
  t.mock.method(globalThis, 'fetch', async () => new Response('{}', { status: 200 }))
  await assert.rejects(
    fetchStepPlanUsage({ apiKey: 'sk-test' }),
    (error) => error instanceof StepPlanApiError && error.code === 'INVALID_RESPONSE',
  )
})
