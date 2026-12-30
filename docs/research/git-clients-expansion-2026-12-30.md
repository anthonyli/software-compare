# Git 客户端补充（2026-12-30，UTC+8）

现有 Git 客户端分类由 12 增至 16，未新增分类、未修改旧产品数据或 ID。

- Tower：官方 pricing 页面直取显示 USD 69/129/149 每用户/年，浏览地区可能显示本地币种。官网 [专门的免费模式说明](https://www.git-tower.com/free) 明确 Mac 已支持而 Windows 尚待推出，优先于泛化价格页。Mac 18.6（2026-12-15，macOS 14+），Windows 16.0（2026-11-27，Windows 10+，x64/ARM）；30 日 Pro 试用无信用卡，试用后只读，不得误标免费提交/推送。Basic 云托管，Pro 自建服务；PR 评论在 Azure DevOps 只读。产品图标来自官方 [报道媒体资源](https://www.git-tower.com/company/press/) 浅色 Dock Icon，来源、SHA 与显示尺寸记于公开资源通知，未使用其他品牌或公司 Logo。
- GitUp：官方 v1.6.0 发布 2026-12-07 18:04:43 UTC（东八区 2026-12-08）。源码 GPL v3，免费，Mac；高级提交视图单行暂存，图形化重写提交，冲突可以调用外部工具，未核实完整 PR 管理。
- Git Extensions：GitHub API v7.2.1 发布 2026-08-18 20:28:37 UTC（东八区 2026-08-19），官方 x64/ARM64 MSI 和便携 zip；许可证 API 返回 NOASSERTION，但 tagged LICENSE.md 的正文是 GNU GPL v3。采用稳定文档 7.2，GitHub 插件查看 PR 差异和评论、创建 PR；PR 模板提示不要使用插件表单。交互变基部分使用 Git 编辑器，冲突启动配置的 merge tool；不视为内置三栏编辑器。旧 Mono 版本不计为当前跨平台。
- Gittyup：GitHub API gittyup_v2.0.0 发布 2025-11-30 10:42:41 UTC（东八区同日），稳定资产为 Linux x86_64 AppImage 与 Flatpak；项目 master 仍活跃。文档列出 Windows/macOS，但维护者在 #903 说明稳定发布包装问题，当前资产缺失；不代替实际安装测试，不把开发构建算为稳定。MIT；版本文档逐行暂存、amend、变基冲突并继续；未核实完整交互变基编辑器和托管 PR。
- GitHub Stars 由既有同步流程填充，不伪造即时值；未下载/运行应用二进制，未操作任何真实仓库、提交、变基、付费、登录或安装软件。其他三款图标继续用站点 fallback，未将源码许可证推断为 Logo 再使用许可。
