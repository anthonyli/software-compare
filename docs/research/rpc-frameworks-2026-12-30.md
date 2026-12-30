# RPC 与微服务通信框架
- Issue #1942，2026-12-30。新增 gRPC 1.86.1、Connect-Go 2.2.0、Dubbo Java 3.3.8、tRPC 11.37.2、Kitex 0.16.4、bRPC 1.18.0。版本和 Stars 对应具体仓库，许可证为 MIT (tRPC) 或 Apache-2.0；运行环境、计算和外部服务独立计费。
- gRPC-Web 不等同原生 HTTP/2 双向流。Connect-Go 2.2.0 新增可选 WebSocket，服务端须显式开启并约束 origins/headers；浏览器支持还取决于对应客户端，WebSocket 握手的 HTTP middleware 不等于逐 RPC 鉴权。依据官方 v2.2.0 release、protocol、streaming 和 deployment 文档。
- Triple HTTP/1 仅 unary；IDL/Java interface 区分。tRPC 的类型推断不是运行时验证，订阅不是双向 RPC；Kitex-Protobuf 不是标准 gRPC；Thrift payload 须匹配；bRPC 的 baidu_std 流不等同标准 gRPC 双向流。
- 不执行真实服务或压力测试。比较基于官方材料，未核实不填 unsupported；原生封面插画，无品牌标记，缺产品 Logo 使用站标。
