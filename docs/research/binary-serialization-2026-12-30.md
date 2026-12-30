# 二进制序列化与协议工具
- Issue #1940，2026-12-30。六款：Protobuf v37.1、FlatBuffers v26.12.11、Cap'n Proto C++ 1.6.1、Avro 1.12.2、msgpack-c cpp-9.0.0、Thrift v0.25.0，逐项关联官方仓库/文档。Cap'n Proto 官方发行包已提供，标签提交日期不是发行时间；MessagePack 仅统计 C++ 实现。
- Protobuf BSD 3-Clause 型条款（含生成代码所有权）、Cap'n Proto MIT、msgpack-c Boost Software License 1.0、其余 Apache-2.0。非同一厂商探测后的标准性能排名。
- Wire schema 兼容和生成代码 runtime 兼容分开；FlatBuffers/FlexBuffers、Cap'n Proto packed/unpacked、Avro Object Container File/单条消息区分。RPC 和安全传输是额外层，第三方实现的语言、校验和资源限制不推断为一致。
- 不下载/安装或执行开发库进行实际跑分。来源及价格/许可口径仅官方材料核对；封面原创，图标缺失用站标。
