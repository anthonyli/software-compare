# OCI 容器镜像构建工具：12 月 29 日核实记录

关联 Issue #1872。本批仅核对公开的版本、文档和产品功能；未实际运行或推送镜像，未访问生产站、安装工具、购买资源。免费软件不包含外部计算、仓库、存储及基础镜像。所有工具使用默认站标，因为没有核实各自产品标志确切授权。

- BuildKit v0.35.2 README + docs/windows.md：Windows Windows-container 实验性，支持 Windows Server 2019/2022、Windows 11，arm64 二进制未官方测试；macOS 只有客户端/需要 Linux VM 或远程；所谓 daemonless 模式仍短暂运行 daemon。Tagged README 明确 OCI exporter 与 attestation 媒体类型及时间戳重写。
- Buildah v1.46.1 docs/buildah-build.1.md：cache-to/from 依赖 layers，远端存中间镜像；非原生 RUN 需要仿真，manifest 组合多平台；SBOM 预设扫描器需独立执行，--source-date-epoch/--timestamp 不保证可变输入。
- Jib v3.5.6-gradle README/FAQ：固定基础镜像摘要，默认 epoch 时间戳，源文件与缓存分层，Docker 本地模式需要 daemon。Repo GitHub Latest 仍是 Gradle v3.5.6，CLI v0.14.0 2026-12-17 更新，Maven 3.5.4/Core 0.28.4；解释组件独立，不强行写一个总版本。
- ko v0.19.2 release 截至 12-28：Linux、Darwin、Windows 的实际官方资产完整，含 Windows arm64/i386/x86_64；默认 SBOM，语言 Go，KOCACHE 可选。官方 docs 见 preflight。
- pack v0.41.0 release 有 macOS Intel/ARM、Linux 多架构、Windows、FreeBSD CLI 资产；仅记录前三主平台（FreeBSD daemon 兼容使用未核实），pack 必需 Docker 兼容 daemon，构建包决定 SBOM/层可复现性。
- apko v1.5.26 tagged README、docs/build-process.md、docs/sbom-composition.md、docs/apko_file.md、internal/cli/build.go：Linux 和 Darwin 实际官方 release 资产（Mac Intel/ARM），无 Windows 资产。APK 架构列表、构建 OCI index、默认 SBOM 可关闭；源码明确 APK 包/索引缓存及预填充离线模式，非通用 Dockerfile 层缓存。按 pinned inputs 条件谈可复现，语言依赖仅当包内嵌 SBOM 追加。
- Kaniko (OSS Container Tools) v1.29.4：独立社区维护分支（486 stars，非 Google 15k 星原档案；非 Chainguard fork）；tagged README、docs/cli.md、docs/telemetry.md：单次一个架构、CI 合并 manifest，缓存首次未命中便不再查后续层；默认关遥测，打开后默认包括全文 Dockerfile、指令、部分参数和 cache key。即使有 RUN secret mount，官方明确构建中的秘密不安全储存，其他 RUN 可能恢复，不能当成工作步骤间安全边界；功能为 partial。原 Google 仓库归档时间由 repo metadata 核实。
- 各 tagged LICENSE Apache-2.0；未验证产品标志具体使用授权，不采用第三方产品图片，保留默认站标。

## 验证

基于主分支 201d48bd4a0db413daf66c6db0f5fa399ca140f3：2 条新增单元测试通过，全量 1165/1165，静态构建 1922 页，SEO 14/14；分类说明和七款详情的中英双语初始 HTML、默认站标以及原创 SVG 的 XML 解析通过。桌面/移动浏览器回归等待 GitHub CI 执行，本地未实际运行浏览器。
