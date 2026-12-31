# Beszel 官方资料核对（2026-12-31 Asia/Shanghai）

Issue #1991。收录在现有 `infrastructure-metrics-monitoring`，不新建近义分类、不引入新的对比维度。用户提供的社交帖子仅作发现线索，不把帖子上的性能和成本主张当作已验证事实。

- [项目与用途](https://beszel.dev/guide/what-is-beszel)：Hub 是基于 PocketBase 的 Web 应用，每个被监控系统运行 Agent。支持主机、Docker/Podman 指标、网络探测、历史图表与告警。轻量是官方定位；没有实际部署或做速度、内存、价格、资源占用基准。
- [Agent 安装](https://beszel.dev/guide/agent-installation)：Docker/Podman、单文件二进制、Homebrew、WinGet/Scoop 等。容器中的宿主资源采集取决于权限、socket、平台能力；通用 token 可自动登记已部署 Agent，而非自动发现网络上的任意服务或 SNMP 设备。macOS/Windows 描述的是 Agent 支持，不宣称 Hub 原生支持相同的平台。
- [v0.22.0 版本](https://github.com/henrygd/beszel/releases/tag/v0.22.0)：正式发行时间 2026-12-29 17:03 UTC，换算北京时间为 2026-12-30 01:03。新增可选只读 MCP；API 不等于 PromQL 查询引擎。
- [许可](https://github.com/henrygd/beszel/blob/v0.22.0/LICENSE)：MIT（Copyright (c) 2024 henrygd）。软件自建免费、资源和运维另计。未在官方资料中找到付费托管产品，用户可赞助项目。
- [通知](https://beszel.dev/guide/notifications/)：支持按 Shoutrrr URI 配置通知渠道。需要实际接收端凭据；未发送告警或连接生产系统。
- [保留源码](https://github.com/henrygd/beszel/blob/v0.22.0/internal/records/records_deletion.go)：`deleteOldSystemStats` 分别按 1m/1h、10m/12h、20m/1d、120m/7d、480m/30d 清理；这不是 30 天分钟级历史。`deleteOldAlertsHistory` 每用户超过 250 条告警历史时保留最新 200 条。
- [作者图标许可](https://github.com/henrygd/beszel/discussions/905)：作者明确允许自由使用，并指向 Dashboard Icons。使用指定仓库 [具体 Beszel 项目图标](https://github.com/homarr-labs/dashboard-icons/blob/main/svg/beszel.svg)，保留原 SVG、无损等比 WebP、精确哈希、维护记录及中央条款页许可，不在产品页加来源文案。
