# 开发凭据泄露防护：来源与边界（2026-12-29，UTC+8）

Issue #1902。新增 5 个独立产品，仅为授权代码的防御性检查进行目录比较，不安装/运行扫描器、不读取或验证任何凭据、不读取第三方仓库内容、不上传源码。

- Gitleaks CLI：[MIT、文件与 Git 历史、基线、钩子和报告](https://github.com/gitleaks/gitleaks)；[官方 Action 独立使用许可与组织仓库需要免费许可证](https://github.com/gitleaks/gitleaks-action)。报告和日志仍属于潜在敏感内容。
- TruffleHog v3：[AGPL、功能、平台与输出](https://github.com/trufflesecurity/trufflehog)、[验证会联系提供商的安全说明](https://github.com/trufflesecurity/trufflehog/security)、[免费开源与 Enterprise 询价](https://trufflesecurity.com/pricing)。
- Yelp detect-secrets：[Apache-2.0、检测插件、钩子](https://github.com/Yelp/detect-secrets)、[基线设计](https://github.com/Yelp/detect-secrets/blob/master/docs/design.md)、[人工审阅](https://github.com/Yelp/detect-secrets/blob/master/docs/audit.md)。不是完整历史扫描器；稳定版日期较久。
- GitGuardian ggshield：[MIT CLI](https://github.com/GitGuardian/ggshield)、[普通扫描使用 API、发送内容但不保存文件和秘密的官方说明](https://docs.gitguardian.com/ggshield-docs/getting-started)、[API 额度](https://docs.gitguardian.com/api-docs/usage-and-quotas)、[计划与计数口径](https://docs.gitguardian.com/platform/user-account/plan-usage)、[定价](https://www.gitguardian.com/pricing)。扫描引擎不因 CLI 开源而自动开源或离线。
- GitHub Secret Protection：[官方定价](https://github.com/security/plans)、[组织私有及内部仓库资格、检测范围](https://docs.github.com/en/code-security/reference/secret-security/secret-scanning-scope)、[推送保护](https://docs.github.com/en/code-security/concepts/secret-security/push-protection)、[账单活跃提交者口径](https://docs.github.com/en/billing/concepts/product-billing/github-advanced-security)。公共仓库基础扫描不等于免费获得所有商用计划能力；基础 GitHub 计划也可能收费。

公开 GitHub repo API 与 releases/latest 在北京时间 11:45–11:47 核对：
| Repo | Stars | latest published_at UTC |
|---|---:|---|
| gitleaks/gitleaks | 32220 | 2026-03-21T02:17:58Z |
| trufflesecurity/trufflehog | 30402 | 2026-12-22T21:22:59Z |
| Yelp/detect-secrets | 4705 | 2024-05-06T18:05:06Z |
| GitGuardian/ggshield | 2043 | 2026-11-24T14:20:09Z |

[Nosey Parker](https://github.com/praetorian-inc/noseyparker) 官方仓库 2026-04-24 已归档，暂不收录为活跃产品。替代方向另行核实。产品标志未取得符合本站展示要求的独立图标许可，保留站标，未计入真实 Logo。
