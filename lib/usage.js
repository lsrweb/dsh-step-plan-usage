export const USAGE_ENDPOINT = 'https://api.stepfun.com/step_plan/v1/usage'

const DEFAULT_TIMEOUT_MS = 10_000

export class StepPlanApiError extends Error {
  constructor(code, message, status = null, details = null) {
    super(message)
    this.name = 'StepPlanApiError'
    this.code = code
    this.status = status
    this.details = details
  }
}

function asFiniteNumber(value) {
  if (value === null || value === undefined || value === '') return null
  const number = Number(value)
  return Number.isFinite(number) ? number : null
}

function asIntegerString(value) {
  if (typeof value === 'bigint') return value.toString()
  if (typeof value === 'number' && Number.isSafeInteger(value)) return String(value)
  if (typeof value === 'string' && /^\d+$/.test(value.trim())) return value.trim()
  return null
}

function clampPercent(value) {
  if (value === null || !Number.isFinite(value)) return null
  return Math.min(100, Math.max(0, value))
}

function percentOf(part, total) {
  if (part === null || total === null || total <= 0n) return null
  const basisPoints = (part * 10_000n + total / 2n) / total
  return Number(basisPoints) / 100
}

function normalizeBucket(bucket, fetchedAtMs) {
  const total = asIntegerString(bucket?.total)
  const remaining = asIntegerString(bucket?.remaining)
  const totalBig = total === null ? null : BigInt(total)
  const remainingBig = remaining === null ? null : BigInt(remaining)
  const usedBig = totalBig !== null && remainingBig !== null
    ? (remainingBig > totalBig ? 0n : totalBig - remainingBig)
    : null
  const apiUsedPercent = clampPercent(asFiniteNumber(bucket?.used_percent))

  return {
    type: typeof bucket?.type === 'string' ? bucket.type : 'unknown',
    total,
    remaining,
    usedPercent: apiUsedPercent ?? percentOf(usedBig, totalBig),
    remainingPercent: percentOf(remainingBig, totalBig),
    resetsAtMs: asFiniteNumber(bucket?.resets_at_ms),
    expiresAtMs: asFiniteNumber(bucket?.expires_at_ms),
    observedAtMs: fetchedAtMs,
  }
}

export function normalizeUsage(input, fetchedAtMs = Date.now()) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    throw new TypeError('额度响应必须是 JSON 对象。')
  }
  if (!input.quota || typeof input.quota !== 'object' || Array.isArray(input.quota)) {
    throw new TypeError('额度响应缺少额度字段。')
  }

  const rawBuckets = Array.isArray(input.quota.credit_buckets)
    ? input.quota.credit_buckets
    : []
  const buckets = rawBuckets.map((bucket) => normalizeBucket(bucket, fetchedAtMs))

  let total = 0n
  let remaining = 0n
  let counted = 0
  for (const bucket of buckets) {
    if (bucket.total === null || bucket.remaining === null) continue
    total += BigInt(bucket.total)
    remaining += BigInt(bucket.remaining)
    counted += 1
  }
  if (remaining > total) remaining = total
  const used = total - remaining

  const plan = input.plan && typeof input.plan === 'object' ? input.plan : {}
  const subscription = plan.subscription && typeof plan.subscription === 'object'
    ? plan.subscription
    : {}
  const account = input.account && typeof input.account === 'object' ? input.account : {}

  return {
    schemaVersion: asFiniteNumber(input.schema_version),
    observedAtMs: asFiniteNumber(input.observed_at_ms) ?? fetchedAtMs,
    fetchedAtMs,
    endpoint: USAGE_ENDPOINT,
    scope: typeof input.scope === 'string' ? input.scope : null,
    accountId: account.id === null || account.id === undefined ? null : String(account.id),
    plan: {
      state: typeof plan.state === 'string' ? plan.state : null,
      family: typeof plan.family === 'string' ? plan.family : null,
      name: typeof plan.name === 'string' ? plan.name : null,
      subscriptionId: subscription.id === null || subscription.id === undefined
        ? null
        : String(subscription.id),
      expiresAtMs: asFiniteNumber(subscription.expires_at_ms),
    },
    quota: {
      state: typeof input.quota.state === 'string' ? input.quota.state : null,
      allowed: input.quota.allowed !== false,
      reason: typeof input.quota.reason === 'string' ? input.quota.reason : null,
      windows: Array.isArray(input.quota.windows) ? input.quota.windows : [],
      creditBuckets: buckets,
    },
    summary: {
      bucketCount: counted,
      total: counted > 0 ? total.toString() : null,
      remaining: counted > 0 ? remaining.toString() : null,
      used: counted > 0 ? used.toString() : null,
      usedPercent: counted > 0 ? percentOf(used, total) : null,
      remainingPercent: counted > 0 ? percentOf(remaining, total) : null,
    },
  }
}

function validateApiKey(apiKey) {
  const value = String(apiKey ?? '').trim()
  if (!value) {
    throw new StepPlanApiError('INVALID_API_KEY', 'API 密钥 不能为空')
  }
  if (!/^[\x21-\x7E]+$/.test(value)) {
    throw new StepPlanApiError('INVALID_API_KEY', 'API 密钥 含有无效字符')
  }
  return value
}

function errorForStatus(status) {
  if (status === 401) {
    return new StepPlanApiError('UNAUTHORIZED', 'API 密钥 无效或缺失（HTTP 401）', status)
  }
  if (status === 403) {
    return new StepPlanApiError('FORBIDDEN', 'StepFun 拒绝访问（HTTP 403）', status)
  }
  if (status === 429) {
    return new StepPlanApiError('RATE_LIMITED', 'StepFun 请求过于频繁，请稍后重试（HTTP 429）', status)
  }
  if (status >= 500) {
    return new StepPlanApiError('UPSTREAM_ERROR', `StepFun 服务暂时不可用（HTTP ${status}）`, status)
  }
  return new StepPlanApiError(
    'UPSTREAM_ERROR',
    `阶跃星辰接口请求失败（HTTP ${status}）`,
    status,
  )
}

export async function fetchStepPlanUsage({
  apiKey,
  timeoutMs = DEFAULT_TIMEOUT_MS,
  signal,
  fetchImpl = globalThis.fetch,
} = {}) {
  const key = validateApiKey(apiKey)
  if (typeof fetchImpl !== 'function') {
    throw new StepPlanApiError('NETWORK_ERROR', '当前运行环境不支持 fetch')
  }

  const timeout = Math.min(60_000, Math.max(1_000, Number(timeoutMs) || DEFAULT_TIMEOUT_MS))
  const controller = new AbortController()
  const abortFromCaller = () => controller.abort(signal?.reason)
  if (signal?.aborted) abortFromCaller()
  else signal?.addEventListener('abort', abortFromCaller, { once: true })

  const timer = setTimeout(() => {
    controller.abort(new StepPlanApiError('TIMEOUT', `查询超时（${timeout} ms）`))
  }, timeout)

  try {
    const response = await fetchImpl(USAGE_ENDPOINT, {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${key}`,
        Accept: 'application/json',
      },
      signal: controller.signal,
    })

    const text = await response.text()
    let data = null
    if (text) {
      try {
        data = JSON.parse(text)
      } catch {
        throw new StepPlanApiError('INVALID_RESPONSE', 'StepFun 返回了非 JSON 响应', response.status)
      }
    }

    if (!response.ok) throw errorForStatus(response.status)
    try {
      return normalizeUsage(data)
    } catch (error) {
      throw new StepPlanApiError('INVALID_RESPONSE', error?.message || 'StepFun 返回了无效的用量响应', response.status)
    }
  } catch (error) {
    if (signal?.aborted) throw error
    if (controller.signal.aborted) {
      if (controller.signal.reason instanceof StepPlanApiError) throw controller.signal.reason
      throw new StepPlanApiError('TIMEOUT', `查询超时（${timeout} ms）`)
    }
    if (error instanceof StepPlanApiError) throw error
    throw new StepPlanApiError('NETWORK_ERROR', `无法连接阶跃星辰接口。`)
  } finally {
    clearTimeout(timer)
    signal?.removeEventListener('abort', abortFromCaller)
  }
}

export function formatCredits(value) {
  if (value === null || value === undefined || value === '') return '—'
  const text = String(value)
  return /^\d+$/.test(text) ? text.replace(/\B(?=(\d{3})+(?!\d))/g, ',') : text
}

export function formatPercent(value) {
  return typeof value === 'number' && Number.isFinite(value) ? `${value.toFixed(1)}%` : '—'
}

export function formatTimestamp(value, locale = 'zh-CN') {
  const number = asFiniteNumber(value)
  if (number === null || number <= 0) return '—'
  return new Date(number).toLocaleString(locale, { hour12: false })
}

export function formatUsageText(usage, locale = 'zh-CN') {
  if (!usage) return '未获取到阶跃星辰额度'

  const lines = [
    '阶跃星辰额度',
    `套餐: ${usage.plan?.name || '—'}`,
  ]

  if (usage.summary?.bucketCount === 0) {
    lines.push('接口未返回额度明细。')
  } else {
    lines.push(
      `剩余: ${formatCredits(usage.summary?.remaining)} / ${formatCredits(usage.summary?.total)} 点 (${formatPercent(usage.summary?.remainingPercent)})`,
      `已用: ${formatPercent(usage.summary?.usedPercent)}`,
    )
  }

  lines.push(
    `订阅到期: ${formatTimestamp(usage.plan?.expiresAtMs, locale)}`,
    `观测时间: ${formatTimestamp(usage.observedAtMs, locale)}`,
  )

  if (usage.quota?.allowed === false) {
    lines.push(`当前不允许调用: ${usage.quota.reason || '—'}`)
  }

  if (usage.quota?.creditBuckets?.length > 1) {
    lines.push('', '额度明细：')
    for (const bucket of usage.quota.creditBuckets) {
      lines.push(`- ${bucket.type}: ${formatCredits(bucket.remaining)} / ${formatCredits(bucket.total)} 点 (${formatPercent(bucket.remainingPercent)})`)
    }
  }

  return lines.join('\n')
}
