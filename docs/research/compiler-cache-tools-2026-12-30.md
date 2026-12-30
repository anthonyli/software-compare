# 编译缓存与构建加速（2026-12-30）

Issue #1947。四款工具与 native-build-tools 的构建图管理分开。官方最新：sccache v0.23.0 (安全发布，分布式服务应升级)，ccache v4.14.4，BuildCache v0.33.2（GitLab 标签日期 2026-10-06，不用旧 GitHub 镜像更新指标），Kache v2.6.1（修复旧/错误缓存）。GitHub 的精确发布时间及 Stars 留给同步步骤，GitLab 发布时刻未知；BuildCache 的 v0.33.2 标签不能冒充精确发布时间。

- sccache/Kache 固定 tag LICENSE 均 Apache-2.0；ccache 官方 GPL-3.0-or-later；BuildCache 当前 Zlib（固定 tag LICENSE/配置）。
- BuildCache v0.33.2 config 默认 MAX_CACHE_SIZE 5368709120 B，单条本地/远端 134217728 B，链接缓存只 TI C6x。支持 HTTP/Redis/S3，可接外部 icecc，并不是自带调度器。
- sccache v0.23.0 README Rust 增量默认不缓存，SCCACHE_ALLOW_INCREMENTAL=1 放行但不缓存增量单元，=cache 缓存符合条件的输出，命中不恢复/更新本地增量工作目录且这些编译不会分发给远端执行；链接器产物及 proc macro 区别。Kache v2.6.1 docs 的 Linux/macOS 与 Windows 默认 executable caching 区别，兼容增量 seed 需要支持 rustc 1.98+。
- 各官方链接见数据 sources，未安装、未跑真实编译、未创建云资源或访问生产站。缓存可信边界、存储成本与实测不得混淆。
