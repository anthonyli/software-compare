# 服务注册发现与配置中心
- Issue #1938，2026-12-30。核实 Nacos 3.3.1、Consul 2.1.1、etcd 3.7.5、ZooKeeper current 3.10.0/stable 3.9.7、Eureka stable v2.0.6（GitHub 最新为 v1.10.19-rc.4）、Apollo 3.1.0。源码及版本链接逐产品记录。
- Consul BUSL-1.1 与 Apache-2.0 分开；IBM 许可授权的内部生产使用与竞争付费产品不同，四年后每版本 MPL-2.0。HCP Dedicated 2025-11-12 已终止。阿里云 MSE Nacos/ZooKeeper 单独按规格、地域、节点、时长及网络收费，不将其算作开源免费云档。
- 服务目录健康探针区别于 Lease/临时节点与 Eureka 续约，自我保护可保留失效记录；Watch 历史窗口与配置版本回滚不同。Apollo 内部服务发现不是通用注册中心。Nacos 3.3 AI Registry 和 API 认证默认值仅限该版本边界，不承诺任意 Agent 集成。
- 只做官方材料核对与目录测试；未启动真实集群、外部配置、部署或接入密钥。
