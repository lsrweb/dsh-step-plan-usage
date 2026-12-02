# 阶跃星辰

[简体中文](README.zh.md) · [English](README.md)

A DeepSeek Harness (DSH) plugin that queries remaining StepFun **Step Code Plan** credits.

## Features

- Hover over the ring beside a selected StepFun model to see remaining credits and plan expiry.
- View remaining credits, total credits, used percentage, plan expiry, and observation time in **Settings → 阶跃星辰**.
- Store the API key in DSH Credentials instead of plugin configuration.
- Query from chat with `/step-plan`, `/step-plan refresh`, or `/step-plan json`.
- Expose the `step_plan_usage` agent tool.
- Read `STEP_API_KEY` from DSH Credentials or the process environment by default.

The indicator matches the provider ID, model ID, and display name supplied by DSH, such as stepfun or step-5. Completely renamed models may be missed.

## Screenshots

The screenshots show sample quota data. The plugin interface uses Simplified Chinese.

![StepFun settings](media/settings.png)

![Quota popover beside the model selector](media/model-popover.png)

## Install

Install the published release:

```bash
dsh plugin --profile desktop add dsh-step-plan-usage
```

Then open **Settings → 阶跃星辰**.

## Usage

1. Create or copy an API key from the [StepFun platform](https://platform.stepfun.com/interface-key).
2. Paste it into **Settings → 阶跃星辰** and click **验证并保存** (Verify and save).
3. View the remaining credits, or click **刷新额度** (Refresh) to bypass the 15-second cache.
4. Enter `/step-plan` in chat for the same report.

To use an environment variable instead of saving the key in the UI:

```powershell
$env:STEP_API_KEY = "YOUR_STEP_API_KEY"
```

## API and privacy

The plugin calls only the official usage endpoint:

```text
GET https://api.stepfun.com/step_plan/v1/usage
Authorization: Bearer <API Key>
```

The key is stored in DSH Credentials and forwarded by the plugin only to `api.stepfun.com`. The response includes the plan name, account ID, credit buckets, expiry, and observation time. The plugin does not request call details or persist usage history.

## Optional configuration

The `config` object in `cordis.patch.yml` accepts:

| Field | Default | Description |
| --- | --- | --- |
| `apiKeyEnv` | `STEP_API_KEY` | DSH Credentials / environment variable name |
| `timeoutMs` | `10000` | Upstream timeout, 1000–60000 ms |
| `cacheTtlMs` | `15000` | In-memory cache TTL, 0–300000 ms; 0 disables caching |
| `locale` | `zh-CN` | Date format locale in quota reports, for example `zh-CN` |

## Development

```bash
npm test
node --check index.js
node --check client.js
```

## License

MIT
