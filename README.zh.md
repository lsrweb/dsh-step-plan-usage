# 阶跃星辰

一个 DeepSeek Harness（DSH）插件，用于查询 StepFun **Step Code Plan** 的剩余 Credit 额度。

## 功能

- 在 DSH「设置 → 阶跃星辰」中查看剩余额度、总额度、已用百分比、套餐到期时间和观测时间。
- API Key 通过 DSH Credentials 保存，不写入插件配置文件。
- 支持聊天命令 `/step-plan`、`/step-plan refresh` 和 `/step-plan json`。
- 向 Agent 提供 `step_plan_usage` 工具，可直接询问“Step Code Plan 还剩多少额度”。
- 默认读取 `STEP_API_KEY`；也兼容 DSH 凭据中心中同名的密钥。

## 安装

安装已发布的版本：

~~~bash
dsh plugin --profile desktop add dsh-step-plan-usage
~~~

安装后打开 **Settings → 阶跃星辰**。

## 使用

1. 在 [StepFun 开放平台](https://platform.stepfun.com/interface-key) 创建或复制 API Key。
2. 粘贴到 **Settings → 阶跃星辰**，点击「验证并保存」。
3. 页面会显示剩余 Credit；点击「刷新额度」可绕过 15 秒缓存实时查询。
4. 在聊天中输入 `/step-plan` 也可以查询。

如果不想在界面保存密钥，可以在启动 DSH 前设置环境变量：

```powershell
$env:STEP_API_KEY = "YOUR_STEP_API_KEY"
```

## 接口与隐私

插件只调用官方用量接口：

```text
GET https://api.stepfun.com/step_plan/v1/usage
Authorization: Bearer <API Key>
```

API Key 保存在 DSH 凭据中心，仅由插件转发至 `api.stepfun.com`。查询结果包含套餐名称、账号 ID、额度桶、到期时间和观测时间；插件不请求调用明细，也不保存历史用量。

## 可选配置

`cordis.patch.yml` 中的 `config` 支持以下字段：

| 字段 | 默认值 | 说明 |
| --- | --- | --- |
| `apiKeyEnv` | `STEP_API_KEY` | DSH Credentials / 环境变量名称 |
| `timeoutMs` | `10000` | 上游请求超时，范围 1000–60000 毫秒 |
| `cacheTtlMs` | `15000` | 内存缓存时长，范围 0–300000 毫秒；0 表示每次实时查询 |
| `locale` | `zh-CN` | 工具与 `/step-plan` 命令的输出语言，例如 `en-US` |

## 开发与测试

```bash
npm test
node --check index.js
node --check client.js
```

## 许可证

MIT
