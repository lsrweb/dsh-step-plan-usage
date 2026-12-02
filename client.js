window.__ModuleLoader__.load({
  id: 'dsh-step-plan-usage',
  factory(require) {
    const React = require('react')
    const { createPortal } = require('react-dom')
    const h = React.createElement
    const NS = 'dsh-step-plan-usage'
    const ROUTE = '/dsh-step-plan'

    const en = {
      'nav.title': '阶跃星辰',
      'title': '阶跃星辰',
      'subtitle': 'Remaining credits from StepFun',
      'key.title': 'API Key',
      'key.placeholder': 'sk-...',
      'key.save': 'Verify and save',
      'key.clear': 'Remove saved key',
      'key.configured': 'Configured',
      'key.missing': 'Not configured',
      'key.source': 'Source',
      'key.help': 'Stored in DSH Credentials; the plugin forwards it only to api.stepfun.com.',
      'key.get': 'Get an API key',
      'quota.title': 'Remaining credits',
      'quota.refresh': 'Refresh',
      'quota.loading': 'Loading…',
      'quota.empty': 'No credit bucket was returned.',
      'quota.remaining': 'Remaining',
      'quota.total': 'Total',
      'quota.used': 'Used',
      'quota.expires': 'Plan expires',
      'quota.observed': 'Observed at',
      'quota.allowed': 'Calls allowed',
      'quota.blocked': 'Calls blocked',
      'quota.reason': 'Reason',
      'quota.buckets': 'Credit buckets',
      'status.error': 'Status unavailable',
      'error.load': 'Could not load Step Plan status.',
      'error.save': 'Could not save the API Key.',
      'error.clear': 'Could not remove the API Key.',
      'error.MISSING_API_KEY': 'No API Key configured. Save one above or set STEP_API_KEY.',
      'error.UNAUTHORIZED': 'The API Key is invalid or missing.',
      'error.FORBIDDEN': 'StepFun denied access.',
      'error.RATE_LIMITED': 'Too many requests; try again shortly.',
      'error.TIMEOUT': 'The request timed out.',
      'error.NETWORK_ERROR': 'Could not connect to StepFun.',
      'error.UPSTREAM_ERROR': 'StepFun is temporarily unavailable.',
      'error.INVALID_RESPONSE': 'StepFun returned an invalid usage response.',
      'error.INVALID_API_KEY': 'The API Key is empty or invalid.',
      'error.INVALID_REQUEST': 'The request was invalid.',
      'error.INTERNAL_ERROR': 'The plugin encountered an internal error.',
      'success.save': 'API Key verified and saved.',
      'success.clear': 'Saved API Key removed.',
    }

    const zh = {
      'nav.title': '阶跃星辰',
      'title': '阶跃星辰',
      'subtitle': 'StepFun 套餐剩余额度',
      'key.title': 'API Key',
      'key.placeholder': 'sk-...',
      'key.save': '验证并保存',
      'key.clear': '移除已保存密钥',
      'key.configured': '已配置',
      'key.missing': '未配置',
      'key.source': '来源',
      'key.help': '密钥保存在 DSH 凭据中心，仅由插件转发至 api.stepfun.com。',
      'key.get': '获取 API Key',
      'quota.title': '剩余额度',
      'quota.refresh': '刷新额度',
      'quota.loading': '正在加载…',
      'quota.empty': '接口未返回 Credit 额度桶。',
      'quota.remaining': '剩余',
      'quota.total': '总额',
      'quota.used': '已用',
      'quota.expires': '套餐到期',
      'quota.observed': '观测时间',
      'quota.allowed': '当前允许调用',
      'quota.blocked': '当前禁止调用',
      'quota.reason': '原因',
      'quota.buckets': '额度桶',
      'status.error': '状态不可用',
      'error.load': '无法加载 Step Plan 状态。',
      'error.save': '无法保存 API Key。',
      'error.clear': '无法移除 API Key。',
      'error.MISSING_API_KEY': '尚未配置 API Key。请在上方保存，或设置 STEP_API_KEY 环境变量。',
      'error.UNAUTHORIZED': 'API Key 无效或缺失。',
      'error.FORBIDDEN': 'StepFun 拒绝访问。',
      'error.RATE_LIMITED': '请求过于频繁，请稍后重试。',
      'error.TIMEOUT': '请求超时。',
      'error.NETWORK_ERROR': '无法连接 StepFun。',
      'error.UPSTREAM_ERROR': 'StepFun 服务暂时不可用。',
      'error.INVALID_RESPONSE': 'StepFun 返回了无效的用量响应。',
      'error.INVALID_API_KEY': 'API Key 为空或无效。',
      'error.INVALID_REQUEST': '请求无效。',
      'error.INTERNAL_ERROR': '插件内部错误。',
      'success.save': 'API Key 验证成功并已保存。',
      'success.clear': '已移除保存的 API Key。',
    }

    const css = `
      .spu-page { box-sizing: border-box; width: 100%; max-width: 780px; color: var(--dsw-alias-label-primary); font-family: inherit; }
      .spu-page *, .spu-page *::before, .spu-page *::after { box-sizing: border-box; }
      .spu-header { display: flex; align-items: flex-start; justify-content: space-between; gap: 16px; margin-bottom: 20px; }
      .spu-title { margin: 0; font-size: 20px; line-height: 1.35; font-weight: 650; }
      .spu-subtitle { margin: 5px 0 0; color: var(--dsw-alias-label-secondary); font-size: 13px; line-height: 1.5; }
      .spu-card { padding: 18px; border: 1px solid var(--dsw-alias-border-l1); border-radius: 12px; background: var(--dsw-alias-bg-layer-1); }
      .spu-card + .spu-card { margin-top: 14px; }
      .spu-card-head { display: flex; align-items: center; justify-content: space-between; gap: 12px; margin-bottom: 14px; }
      .spu-card-title { margin: 0; font-size: 14px; font-weight: 650; }
      .spu-badge { display: inline-flex; align-items: center; gap: 6px; padding: 3px 8px; border: 1px solid currentColor; border-radius: 999px; font-size: 11px; line-height: 1.4; white-space: nowrap; }
      .spu-ok { color: var(--dsw-alias-state-success-primary); }
      .spu-warn { color: var(--dsw-alias-state-warn-primary); }
      .spu-error { color: var(--dsw-alias-state-error-primary); }
      .spu-muted { color: var(--dsw-alias-label-secondary); }
      .spu-row { display: flex; align-items: center; gap: 10px; }
      .spu-input { flex: 1; min-width: 0; height: 36px; padding: 0 11px; border: 1px solid var(--dsw-alias-border-l2); border-radius: 8px; outline: none; background: var(--dsw-alias-bg-base); color: var(--dsw-alias-label-primary); font: inherit; font-size: 13px; }
      .spu-input:focus { border-color: var(--dsw-alias-brand-primary); }
      .spu-input:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary); outline-offset: 2px; }
      .spu-button { height: 36px; padding: 0 13px; border: 1px solid var(--dsw-alias-border-l2); border-radius: 8px; background: var(--dsw-alias-bg-layer-2); color: var(--dsw-alias-label-primary); font: inherit; font-size: 13px; cursor: pointer; white-space: nowrap; }
      .spu-button:hover:not(:disabled) { border-color: var(--dsw-alias-brand-primary); color: var(--dsw-alias-brand-primary); }
      .spu-button:disabled { opacity: .5; cursor: not-allowed; }
      .spu-button-primary { border-color: var(--dsw-alias-brand-primary); background: var(--dsw-alias-brand-primary); color: var(--dsw-alias-bg-base); }
      .spu-button-primary:hover:not(:disabled) { color: var(--dsw-alias-bg-base); filter: brightness(1.05); }
      .spu-help { margin: 10px 0 0; color: var(--dsw-alias-label-secondary); font-size: 12px; line-height: 1.6; }
      .spu-link { color: var(--dsw-alias-brand-primary); text-decoration: none; }
      .spu-link:hover { text-decoration: underline; }
      .spu-alert { margin: 0 0 14px; padding: 10px 12px; border: 1px solid currentColor; border-radius: 8px; font-size: 13px; line-height: 1.5; white-space: pre-wrap; word-break: break-word; }
      .spu-hero { display: flex; align-items: baseline; gap: 8px; margin: 4px 0 2px; }
      .spu-hero-value { font-size: 30px; line-height: 1.15; font-weight: 700; letter-spacing: -.02em; }
      .spu-hero-unit { color: var(--dsw-alias-label-secondary); font-size: 13px; }
      .spu-bar { height: 8px; margin: 14px 0 8px; overflow: hidden; border-radius: 999px; background: var(--dsw-alias-bg-layer-2); }
      .spu-bar-fill { height: 100%; border-radius: inherit; transition: width .2s ease; }
      .spu-metrics { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px; margin-top: 16px; }
      .spu-metric { min-width: 0; padding: 11px 12px; border-radius: 9px; background: var(--dsw-alias-bg-layer-2); }
      .spu-metric-label { color: var(--dsw-alias-label-secondary); font-size: 11px; line-height: 1.4; }
      .spu-metric-value { margin-top: 4px; font-size: 13px; line-height: 1.45; word-break: break-word; }
      .spu-buckets { margin-top: 14px; padding-top: 13px; border-top: 1px solid var(--dsw-alias-border-l1); }
      .spu-bucket + .spu-bucket { margin-top: 10px; }
      .spu-bucket-head { display: flex; justify-content: space-between; gap: 12px; font-size: 12px; line-height: 1.5; }
      @media (max-width: 560px) {
        .spu-header { flex-direction: column; }
        .spu-row { align-items: stretch; flex-direction: column; }
        .spu-metrics { grid-template-columns: 1fr; }
        .spu-card { padding: 15px; }
      }
    `

    function fmtCredits(value) {
      if (value === null || value === undefined || value === '') return '—'
      const text = String(value)
      return /^\d+$/.test(text) ? text.replace(/\B(?=(\d{3})+(?!\d))/g, ',') : text
    }

    function fmtPercent(value) {
      return typeof value === 'number' && Number.isFinite(value) ? `${value.toFixed(1)}%` : '—'
    }

    function fmtDate(value) {
      const number = Number(value)
      if (!Number.isFinite(number) || number <= 0) return '—'
      return new Date(number).toLocaleString(undefined, { hour12: false })
    }

    async function fetchJson(path, options = {}) {
      const controller = new AbortController()
      const timer = setTimeout(() => controller.abort(), 20_000)
      try {
        const response = await fetch(`${ROUTE}${path}`, {
          ...options,
          headers: {
            ...(options.body ? { 'Content-Type': 'application/json' } : {}),
            ...(options.headers || {}),
          },
          cache: 'no-store',
          signal: controller.signal,
        })
        const data = await response.json().catch(() => ({}))
        if (!response.ok || data?.ok === false) {
          const error = new Error(data?.error || `HTTP ${response.status}`)
          error.code = data?.code || `HTTP_${response.status}`
          throw error
        }
        return data
      } finally {
        clearTimeout(timer)
      }
    }

    function errorText(error, t, fallback) {
      const code = error?.code === 'HTTP_401' ? 'UNAUTHORIZED'
        : error?.code === 'HTTP_403' ? 'FORBIDDEN'
          : error?.code === 'HTTP_429' ? 'RATE_LIMITED'
            : error?.code
      if (code) {
        const key = `error.${code}`
        const translated = t(key)
        if (translated && translated !== key) return translated
      }
      return [fallback, error?.message || error].filter(Boolean).join(' ')
    }

    function QuotaBar({ percent, label, valueText }) {
      const value = Math.min(100, Math.max(0, Number(percent) || 0))
      const color = value <= 10
        ? 'var(--dsw-alias-state-error-primary)'
        : value <= 25
          ? 'var(--dsw-alias-state-warn-primary)'
          : 'var(--dsw-alias-state-success-primary)'
      return h('div', {
        className: 'spu-bar',
        role: 'progressbar',
        'aria-valuemin': 0,
        'aria-valuemax': 100,
        'aria-valuenow': value,
        'aria-label': label,
        'aria-valuetext': valueText,
      }, h('div', {
        className: 'spu-bar-fill',
        style: { width: `${value}%`, background: color },
      }))
    }

    function StepPlanPage({ ctx, t }) {
      const [status, setStatus] = React.useState(null)
      const [statusReady, setStatusReady] = React.useState(false)
      const [usage, setUsage] = React.useState(null)
      const [apiKey, setApiKey] = React.useState('')
      const [busy, setBusy] = React.useState('')
      const [error, setError] = React.useState('')
      const [message, setMessage] = React.useState('')

      const load = React.useCallback(async (refresh = false) => {
        setBusy('load')
        setError('')
        setMessage('')
        let statusFetched = false
        try {
          const nextStatus = await fetchJson('/status')
          setStatus(nextStatus)
          statusFetched = true
          setStatusReady(true)
          if (nextStatus.key?.configured) {
            const nextUsage = await fetchJson(`/usage${refresh ? '?refresh=1' : ''}`)
            setUsage(nextUsage.usage || null)
          } else {
            setUsage(null)
          }
        } catch (err) {
          setStatusReady(statusFetched)
          setError(errorText(err, t, t('error.load')))
        } finally {
          setBusy('')
        }
      }, [t])

      React.useEffect(() => {
        load()
      }, [load])

      const saveKey = async () => {
        const value = apiKey.trim()
        if (!value || busy) return
        setBusy('save')
        setError('')
        setMessage('')
        try {
          const result = await fetchJson('/key', {
            method: 'POST',
            body: JSON.stringify({ apiKey: value }),
          })
          setApiKey('')
          setUsage(result.usage || null)
          try {
            const nextStatus = await fetchJson('/status')
            setStatus(nextStatus)
            setStatusReady(true)
          } catch {
            setStatus(null)
            setStatusReady(false)
          }
          setMessage(t('success.save'))
        } catch (err) {
          setError(errorText(err, t, t('error.save')))
        } finally {
          setBusy('')
        }
      }

      const clearKey = async () => {
        if (busy) return
        setBusy('clear')
        setError('')
        setMessage('')
        try {
          await fetchJson('/key', { method: 'DELETE' })
          const nextStatus = await fetchJson('/status')
          setStatus(nextStatus)
          setStatusReady(true)
          if (nextStatus.key?.configured) {
            const nextUsage = await fetchJson('/usage')
            setUsage(nextUsage.usage || null)
          } else {
            setUsage(null)
          }
          setMessage(t('success.clear'))
        } catch (err) {
          setError(errorText(err, t, t('error.clear')))
        } finally {
          setBusy('')
        }
      }

      const configured = Boolean(status?.key?.configured)
      const summary = usage?.summary
      const remainingPercent = summary?.remainingPercent
      const quotaState = usage?.quota?.allowed === false ? 'blocked' : 'allowed'

      return h('div', { className: 'spu-page' },
        h('style', null, css),
        h('div', { className: 'spu-header' },
          h('div', null,
            h('h2', { className: 'spu-title' }, t('title')),
            h('p', { className: 'spu-subtitle' }, usage?.plan?.name ? `${t('subtitle')} · ${usage.plan.name}` : t('subtitle')),
          ),
          !statusReady
            ? h('span', { className: 'spu-badge spu-error' }, t('status.error'))
            : configured
              ? h('span', { className: 'spu-badge spu-ok' }, t('key.configured'))
              : h('span', { className: 'spu-badge spu-warn' }, t('key.missing')),
        ),
        error ? h('div', { className: 'spu-alert spu-error', role: 'alert' }, error) : null,
        message ? h('div', { className: 'spu-alert spu-ok', role: 'status' }, message) : null,
        h('section', { className: 'spu-card' },
          h('div', { className: 'spu-card-head' },
            h('h3', { className: 'spu-card-title' }, t('key.title')),
            status?.key?.source
              ? h('span', { className: 'spu-badge spu-muted' }, `${t('key.source')}: ${status.key.source}`)
              : null,
          ),
          h('div', { className: 'spu-row' },
            h('input', {
              className: 'spu-input',
              type: 'password',
              value: apiKey,
              placeholder: t('key.placeholder'),
              autoComplete: 'off',
              spellCheck: false,
              'aria-label': t('key.title'),
              onChange: (event) => setApiKey(event.target.value),
              onKeyDown: (event) => {
                if (event.key === 'Enter') saveKey()
              },
            }),
            h('button', {
              className: 'spu-button spu-button-primary',
              type: 'button',
              disabled: Boolean(busy) || !apiKey.trim(),
              onClick: saveKey,
            }, busy === 'save' ? t('quota.loading') : t('key.save')),
            configured
              ? h('button', {
                  className: 'spu-button',
                  type: 'button',
                  disabled: Boolean(busy),
                  onClick: clearKey,
                }, busy === 'clear' ? t('quota.loading') : t('key.clear'))
              : null,
          ),
          h('p', { className: 'spu-help' },
            t('key.help'),
            ' ',
            h('a', {
              className: 'spu-link',
              href: 'https://platform.stepfun.com/interface-key',
              target: '_blank',
              rel: 'noreferrer',
            }, t('key.get')),
          ),
        ),
        h('section', { className: 'spu-card' },
          h('div', { className: 'spu-card-head' },
            h('h3', { className: 'spu-card-title' }, t('quota.title')),
            h('button', {
              className: 'spu-button',
              type: 'button',
              disabled: Boolean(busy),
              onClick: () => load(true),
            }, busy === 'load' ? t('quota.loading') : t('quota.refresh')),
          ),
          !statusReady
            ? h('p', { className: 'spu-help' }, busy ? t('quota.loading') : t('status.error'))
            : !configured
              ? h('p', { className: 'spu-help' }, t('key.missing'))
              : !usage || summary?.bucketCount === 0
                ? h('p', { className: 'spu-help' }, busy ? t('quota.loading') : t('quota.empty'))
              : h(React.Fragment, null,
                  h('div', { className: 'spu-hero' },
                    h('span', { className: 'spu-hero-value' }, fmtCredits(summary?.remaining)),
                    h('span', { className: 'spu-hero-unit' }, 'Credit'),
                  ),
                  h('div', { className: 'spu-help' }, `${t('quota.remaining')} ${fmtPercent(remainingPercent)}`),
                  h(QuotaBar, {
                    percent: remainingPercent,
                    label: t('quota.remaining'),
                    valueText: `${fmtPercent(remainingPercent)} ${t('quota.remaining')}`,
                  }),
                  h('div', { className: 'spu-metrics' },
                    h('div', { className: 'spu-metric' },
                      h('div', { className: 'spu-metric-label' }, t('quota.total')),
                      h('div', { className: 'spu-metric-value' }, fmtCredits(summary?.total)),
                    ),
                    h('div', { className: 'spu-metric' },
                      h('div', { className: 'spu-metric-label' }, t('quota.used')),
                      h('div', { className: 'spu-metric-value' }, fmtPercent(summary?.usedPercent)),
                    ),
                    h('div', { className: 'spu-metric' },
                      h('div', { className: 'spu-metric-label' }, t('quota.expires')),
                      h('div', { className: 'spu-metric-value' }, fmtDate(usage?.plan?.expiresAtMs)),
                    ),
                  ),
                  h('div', { className: 'spu-metrics' },
                    h('div', { className: 'spu-metric' },
                      h('div', { className: 'spu-metric-label' }, t('quota.observed')),
                      h('div', { className: 'spu-metric-value' }, fmtDate(usage?.observedAtMs)),
                    ),
                    h('div', { className: 'spu-metric' },
                      h('div', { className: 'spu-metric-label' }, t('quota.allowed')),
                      h('div', { className: `spu-metric-value ${quotaState === 'blocked' ? 'spu-error' : 'spu-ok'}` },
                        quotaState === 'blocked' ? t('quota.blocked') : t('quota.allowed'),
                      ),
                    ),
                  ),
                  quotaState === 'blocked'
                    ? h('p', { className: 'spu-help spu-error' }, `${t('quota.reason')}: ${usage?.quota?.reason || '—'}`)
                    : null,
                  usage?.quota?.creditBuckets?.length > 1
                    ? h('div', { className: 'spu-buckets' },
                        h('div', { className: 'spu-card-title' }, t('quota.buckets')),
                        usage.quota.creditBuckets.map((bucket, index) => h('div', { className: 'spu-bucket', key: `${bucket.type}-${index}` },
                          h('div', { className: 'spu-bucket-head' },
                            h('span', null, bucket.type),
                            h('span', { className: 'spu-muted' }, `${fmtCredits(bucket.remaining)} / ${fmtCredits(bucket.total)} Credit · ${fmtPercent(bucket.remainingPercent)}`),
                          ),
                        )),
                      )
                    : null,
                ),
        ),
      )
    }


    function ModelLabel({ model, provider, placement, t }) {
      const badge = React.useRef(null)
      const tooltipId = React.useId()
      const [anchor, setAnchor] = React.useState(null)
      const [result, setResult] = React.useState(null)
      const modelName = model?.name || model?.id || ''
      const isStep = placement === 'trigger' && [provider?.id, model?.id, modelName]
        .some((value) => /(?:^|[/:])(?:stepfun(?:[-_]|$)|step[-_ ]?\d)/i.test(value || ''))

      React.useEffect(() => {
        if (!anchor || !isStep) return
        let active = true
        fetchJson('/usage').then(
          (data) => { if (active) setResult({ usage: data.usage }) },
          (error) => { if (active) setResult({ error }) },
        )
        const hide = () => setAnchor(null)
        window.addEventListener('resize', hide)
        window.addEventListener('scroll', hide, true)
        return () => {
          active = false
          window.removeEventListener('resize', hide)
          window.removeEventListener('scroll', hide, true)
        }
      }, [anchor, isStep])

      if (!isStep) return h('span', null, modelName)

      function show() {
        const bounds = badge.current?.getBoundingClientRect()
        if (!bounds) return
        setResult(null)
        setAnchor({ x: bounds.left + bounds.width / 2, top: bounds.top, bottom: bounds.bottom })
      }

      const quota = result?.usage?.summary
      const percent = quota?.remainingPercent
      const fill = Number.isFinite(percent) ? Math.max(0, Math.min(100, percent)) : 0
      const accent = !Number.isFinite(percent) ? 'currentColor' : percent <= 10 ? '#f87171' : percent <= 25 ? '#fbbf24' : '#57c6a2'
      const stroke = Math.PI * 12
      const popover = anchor && createPortal(h('span', {
        id: tooltipId,
        role: 'tooltip',
        style: {
          position: 'fixed',
          zIndex: 10000,
          left: Math.max(12, Math.min(window.innerWidth - 236, anchor.x - 112)),
          ...(anchor.top >= 155 ? { bottom: window.innerHeight - anchor.top + 9 } : { top: anchor.bottom + 9 }),
          width: 224,
          boxSizing: 'border-box',
          padding: '10px 12px',
          border: '1px solid var(--dsw-alias-border-l2, #45454a)',
          borderRadius: 10,
          background: 'var(--dsw-alias-bg-layer-2, #252529)',
          color: 'var(--dsw-alias-label-primary, #eee)',
          boxShadow: '0 6px 24px #0004',
          fontSize: 12,
          lineHeight: 1.6,
          pointerEvents: 'none',
        },
      },
      h('strong', { style: { display: 'block', marginBottom: 3 } }, t('nav.title')),
      !result ? t('quota.loading') : result.error
        ? errorText(result.error, t, t('error.load'))
        : quota && Number.isFinite(percent)
          ? h(React.Fragment, null,
              h('span', { style: { display: 'block' } }, t('quota.remaining'), ' ', fmtCredits(quota.remaining), ' / ', fmtCredits(quota.total), ' Credit · ', fmtPercent(percent)),
              h('span', null, t('quota.expires'), ' ', fmtDate(result.usage.plan?.expiresAtMs)),
            )
          : t('quota.empty'),
      ), document.body)

      return h('span', { style: { display: 'inline-flex', alignItems: 'center', gap: 5 } },
        h('span', {
          ref: badge,
          tabIndex: 0,
          'aria-label': t('quota.title'),
          'aria-describedby': anchor ? tooltipId : undefined,
          onMouseEnter: show,
          onMouseLeave: () => setAnchor(null),
          onFocus: show,
          onBlur: () => setAnchor(null),
          onKeyDown: (event) => { if (event.key === 'Escape') setAnchor(null) },
          style: { display: 'inline-flex', alignItems: 'center', cursor: 'help' },
        }, h('svg', { width: 16, height: 16, viewBox: '0 0 16 16', 'aria-hidden': true },
          h('circle', { cx: 8, cy: 8, r: 6, fill: 'none', stroke: 'currentColor', strokeWidth: 2, opacity: Number.isFinite(percent) ? 0.24 : 0.52 }),
          h('circle', { cx: 8, cy: 8, r: 6, fill: 'none', stroke: accent, strokeWidth: 2, strokeLinecap: 'round', strokeDasharray: String(stroke), strokeDashoffset: stroke * (1 - fill / 100), transform: 'rotate(-90 8 8)', visibility: fill > 0 ? 'visible' : 'hidden' }),
        )),
        h('span', null, modelName),
        popover,
      )
    }


    class ErrorBoundary extends React.Component {
      constructor(props) {
        super(props)
        this.state = { error: null }
      }

      static getDerivedStateFromError(error) {
        return { error }
      }

      render() {
        if (this.state.error) {
          return h('div', { className: 'spu-page' },
            h('style', null, css),
            h('div', { className: 'spu-alert spu-error', role: 'alert' }, String(this.state.error?.message || this.state.error)),
          )
        }
        return this.props.children
      }
    }

    return {
      inject: ['slots', 'locale'],
      apply(ctx) {
        ctx.effect(() => {
          const disposers = [
            ctx.locale.register(NS, 'en', en),
            ctx.locale.register(NS, 'zh', zh),
          ].filter(Boolean)
          return () => disposers.forEach((dispose) => dispose())
        }, 'step-plan-usage: register locale dictionaries')

        ctx.slots.inject('conversation.input.model.label', () => ctx.slots.register({
          name: 'conversation.input.model.label',
        }, (props) => h(ModelLabel, { ...props, t: ctx.locale.bind(NS) })))

        ctx.slots.inject('settings.section', () => ctx.slots.register({
          name: 'settings.section',
          id: NS,
          order: 35,
          label: () => ctx.locale.bind(NS)('nav.title'),
          locale: NS,
          inject: () => ({ ctx }),
        }, (props) => h(ErrorBoundary, null,
          h(StepPlanPage, {
            ...props,
            ctx: props?.ctx || ctx,
            t: ctx.locale.bind(NS),
          }),
        )))
      },
    }
  },
})
