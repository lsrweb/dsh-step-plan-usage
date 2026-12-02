import { createHash } from 'node:crypto'
import { assertTrustedRequest, readJsonBody, writeJson } from './lib/http.js'
import {
  StepPlanApiError,
  USAGE_ENDPOINT,
  fetchStepPlanUsage,
  formatUsageText,
} from './lib/usage.js'

export const inject = ['tools', 'commands', 'credentials', 'webServer']

const DEFAULT_API_KEY_ENV = 'STEP_API_KEY'
const DEFAULT_TIMEOUT_MS = 10_000
const DEFAULT_CACHE_TTL_MS = 15_000
const API_KEY_ENV_PATTERN = /^[A-Za-z_][A-Za-z0-9_]*$/

function clampNumber(value, fallback, min, max) {
  const number = Number(value)
  if (!Number.isFinite(number)) return fallback
  return Math.min(max, Math.max(min, Math.trunc(number)))
}

function resolveSettings(config) {
  const configuredEnv = String(config?.apiKeyEnv || process.env.STEP_PLAN_API_KEY_ENV || '').trim()
  return {
    apiKeyEnv: API_KEY_ENV_PATTERN.test(configuredEnv) ? configuredEnv : DEFAULT_API_KEY_ENV,
    timeoutMs: clampNumber(config?.timeoutMs, DEFAULT_TIMEOUT_MS, 1_000, 60_000),
    cacheTtlMs: clampNumber(config?.cacheTtlMs, DEFAULT_CACHE_TTL_MS, 0, 300_000),
    locale: String(config?.locale || process.env.STEP_PLAN_LOCALE || 'zh-CN'),
  }
}

function keyFingerprint(apiKey) {
  return createHash('sha256').update(apiKey).digest('hex')
}

function errorMessage(error, locale = 'zh-CN') {
  if (error instanceof StepPlanApiError && locale.toLowerCase().startsWith('en')) {
    const messages = {
      MISSING_API_KEY: 'No API Key configured. Save one in Settings > 阶跃星辰 or set STEP_API_KEY.',
      UNAUTHORIZED: 'The API Key is invalid or missing.',
      FORBIDDEN: 'StepFun denied access.',
      RATE_LIMITED: 'Too many requests; try again shortly.',
      TIMEOUT: 'The request timed out.',
      NETWORK_ERROR: 'Could not connect to StepFun.',
      UPSTREAM_ERROR: 'StepFun is temporarily unavailable.',
      INVALID_RESPONSE: 'StepFun returned an invalid usage response.',
      INVALID_API_KEY: 'The API Key is empty or invalid.',
    }
    if (messages[error.code]) return messages[error.code]
  }
  if (error instanceof StepPlanApiError) return error.message
  return String(error?.message || error || 'Unknown error')
}

function errorStatus(error) {
  if (error instanceof TypeError) return 400
  if (error instanceof StepPlanApiError) {
    if (error.code === 'UNAUTHORIZED' || error.code === 'INVALID_API_KEY') return 400
    if (error.code === 'TIMEOUT') return 504
    if (error.code === 'NETWORK_ERROR' || error.code === 'UPSTREAM_ERROR' || error.code === 'INVALID_RESPONSE') return 502
  }
  return 500
}

export function apply(ctx, config) {
  const settings = resolveSettings(config)
  let cache = null

  const clearCache = () => {
    cache = null
  }

  const resolveApiKey = async () => {
    const hit = await ctx.credentials.resolve(settings.apiKeyEnv)
    if (hit?.value) return { value: hit.value, source: hit.source || 'credentials' }
    const ambient = String(process.env[settings.apiKeyEnv] || '').trim()
    return ambient
      ? { value: ambient, source: 'env' }
      : { value: '', source: 'none' }
  }

  const getUsage = async (apiKey, refresh = false) => {
    const fingerprint = keyFingerprint(apiKey)
    if (!refresh && cache && cache.fingerprint === fingerprint && Date.now() - cache.at < settings.cacheTtlMs) {
      return cache.usage
    }
    const usage = await fetchStepPlanUsage({
      apiKey,
      timeoutMs: settings.timeoutMs,
    })
    cache = { fingerprint, at: Date.now(), usage }
    return usage
  }

  const queryUsage = async (refresh = false, signal) => {
    const key = await resolveApiKey()
    if (!key.value) {
      throw new StepPlanApiError(
        'MISSING_API_KEY',
        settings.locale.toLowerCase().startsWith('en')
          ? `No API Key configured. Save one in Settings > 阶跃星辰 or set ${settings.apiKeyEnv}.`
          : `未配置 API Key。请在「设置 > 阶跃星辰」中保存，或设置环境变量 ${settings.apiKeyEnv}。`,
      )
    }
    signal?.throwIfAborted()
    const usage = await getUsage(key.value, refresh)
    signal?.throwIfAborted()
    return usage
  }

  const registerRoute = (path, handler, label) => {
    ctx.effect(() => ctx.webServer.register({
      kind: 'exact',
      path,
      handler,
    }), label)
  }

  registerRoute('/dsh-step-plan/status', async (req, res) => {
    if (!assertTrustedRequest(req, res, ctx)) return
    if (req.method !== 'GET') return writeJson(res, 405, { ok: false, error: 'GET only' })
    try {
      const info = await ctx.credentials.describe(settings.apiKeyEnv)
      writeJson(res, 200, {
        ok: true,
        endpoint: USAGE_ENDPOINT,
        key: {
          name: settings.apiKeyEnv,
          configured: Boolean(info?.configured),
          source: info?.source || null,
          masked: info?.masked || null,
          writable: Boolean(info?.writable),
        },
      })
    } catch (error) {
      writeJson(res, 500, { ok: false, code: 'INTERNAL_ERROR', error: errorMessage(error) })
    }
  }, 'step-plan-usage: GET /dsh-step-plan/status')

  registerRoute('/dsh-step-plan/usage', async (req, res) => {
    if (!assertTrustedRequest(req, res, ctx)) return
    if (req.method !== 'GET') return writeJson(res, 405, { ok: false, error: 'GET only' })
    try {
      const url = new URL(req.url, 'http://localhost')
      const usage = await queryUsage(url.searchParams.get('refresh') === '1')
      writeJson(res, 200, { ok: true, usage })
    } catch (error) {
      writeJson(res, errorStatus(error), {
        ok: false,
        code: error?.code || (error instanceof TypeError ? 'INVALID_REQUEST' : 'ERROR'),
        error: errorMessage(error),
      })
    }
  }, 'step-plan-usage: GET /dsh-step-plan/usage')

  registerRoute('/dsh-step-plan/key', async (req, res) => {
    if (!assertTrustedRequest(req, res, ctx)) return
    if (req.method !== 'POST' && req.method !== 'DELETE') {
      return writeJson(res, 405, { ok: false, error: 'POST or DELETE only' })
    }
    try {
      if (req.method === 'DELETE') {
        await ctx.credentials.unset(settings.apiKeyEnv)
        clearCache()
        return writeJson(res, 200, { ok: true })
      }

      const body = await readJsonBody(req)
      const apiKey = String(body?.apiKey || '').trim()
      if (!apiKey) return writeJson(res, 400, { ok: false, code: 'INVALID_API_KEY', error: 'API Key 不能为空' })
      if (apiKey.length > 4096) return writeJson(res, 400, { ok: false, code: 'INVALID_API_KEY', error: 'API Key 过长' })

      // Verify before persisting so an invalid key never replaces a working one.
      const usage = await fetchStepPlanUsage({ apiKey, timeoutMs: settings.timeoutMs })
      await ctx.credentials.set(settings.apiKeyEnv, apiKey)
      clearCache()
      cache = { fingerprint: keyFingerprint(apiKey), at: Date.now(), usage }
      writeJson(res, 200, { ok: true, usage })
    } catch (error) {
      writeJson(res, errorStatus(error), {
        ok: false,
        code: error?.code || (error instanceof TypeError ? 'INVALID_REQUEST' : 'ERROR'),
        error: errorMessage(error),
      })
    }
  }, 'step-plan-usage: POST/DELETE /dsh-step-plan/key')

  ctx.effect(() => ctx.tools.register({
    name: 'step_plan_usage',
    description: '查询 StepFun Step Code Plan 的剩余 Credit 额度、套餐名称、到期时间和观测时间。需要先在 DSH 设置中配置 StepFun API Key。',
    parameters: {
      type: 'object',
      additionalProperties: false,
      properties: {
        refresh: {
          type: 'boolean',
          default: false,
          description: '为 true 时绕过短期缓存并向 StepFun 发起实时查询；默认使用最多 15 秒的缓存。',
        },
      },
    },
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        required: ['ok', 'text', 'usage'],
        properties: {
          ok: { type: 'boolean', enum: [true] },
          text: { type: 'string' },
          usage: { type: 'object', additionalProperties: true },
        },
      },
      render: (_args, value) => [{ type: 'text', text: value.text }],
    },
    async execute(args, exec) {
      const usage = await queryUsage(Boolean(args?.refresh), exec?.signal)
      return {
        ok: true,
        text: formatUsageText(usage, settings.locale),
        usage,
      }
    },
    timeoutMs: settings.timeoutMs + 5_000,
    isConcurrencySafe: () => true,
  }), 'step-plan-usage: register step_plan_usage tool')

  ctx.effect(() => ctx.commands.register({
    name: 'step-plan',
    description: '查询 Step Code Plan 剩余额度（/step-plan [refresh|json]）',
    input: { hint: '[refresh|json]' },
    recordInput: false,
    async handler({ rawInput, signal }) {
      const command = String(rawInput || '').trim().toLowerCase()
      try {
        const usage = await queryUsage(command === 'refresh', signal)
        return {
          kind: 'success',
          text: command === 'json' ? JSON.stringify(usage, null, 2) : formatUsageText(usage, settings.locale),
        }
      } catch (error) {
        return { kind: 'error', text: errorMessage(error, settings.locale) }
      }
    },
  }), 'step-plan-usage: register /step-plan command')
}
