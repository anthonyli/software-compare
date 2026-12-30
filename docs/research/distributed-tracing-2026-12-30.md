# 分布式链路追踪与 APM
- 调研日期 Shanghai 2026-12-30，Issue #1933。
- Jaeger 2.23、Tempo 3.1、Zipkin 3.6、OpenTelemetry Collector 0.167 官方 GitHub 版本及许可，产品行逐项列来源。Collector 是采集转发层，不提供 trace 搜索/UI/长期存储。
- Jaeger 的内存一体版仅测试，Badger 单机量有限；Tail sampling 需数据管线。Tempo OSS 不内置用户鉴权，可信代理校验租户；Kafka 兼容队列属于分布式部署，存储为对象存储。Zipkin 标准分发与 zipkin-otel 的 OTLP/HTTP 扩展分别表述。
- SigNoz、OpenObserve 从日志分类交叉收录，保留现有产品 ID、许可和价格口径，来源增加追踪文档；不是新增唯一产品。商业 APM 暂不混入未核定价格的服务。
- 云、自建成本分开，未核实地区资格及实际部署性能。官方文档核对，不做实际集群部署。生产 trace 可能包含标识与业务上下文；部署应明确脱敏、访问授权、采样和保留策略。
- 原创分类封面，无第三方产品标志；无可核实产品图标时使用网站默认标志。
