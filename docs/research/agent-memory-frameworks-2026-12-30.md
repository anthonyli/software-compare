# Agent 长期记忆框架 — 2026-12-30（UTC+8）

对应 #1920。按官方定价、产品文档和源码/发行记录对照；不采信社交帖子作为产品事实，不开展联网模型、数据库或实际用户数据测试。

- Mem0：开源 Apache-2.0 与 Platform 是不同交付方式；首 30 天和之后 BYOK 限额分开。OSS 当前迁移移除内置图记忆，实体索引并非时序图谱。Python 2.2.1 与 TS 3.3.1 独立发行。https://mem0.ai/pricing · https://docs.mem0.ai/migration/oss-v2-to-v3 · https://github.com/mem0ai/mem0/releases
- Zep Cloud：商业托管，样例 GitHub 仓库不是 Cloud 源码。Episode credits 按 350 字节计量，不能把每个 episode 等同于一 credit。免费与 Flex/Plus 自动充值和结转分列。https://www.getzep.com/pricing/ · https://help.getzep.com/v4/zep-vs-graphiti
- Graphiti：图数据库和 LLM/embedding 须自备。group_id 不等于授权，且参考服务没有鉴权。Core v1.0.1 与 MCP v2.0.0 分离。https://github.com/getzep/graphiti · https://pypi.org/project/graphiti-core/1.0.1/ · https://help.getzep.com/v4/graphiti/getting-started/overview
- Cognee：OSS 与 Cloud 分开，US$10 是初始而非每月额度；自建默认文件存储不是多 Agent 并发保证，forget 不等于擦除原数据。https://github.com/topoteretes/cognee · https://docs.cognee.ai/cognee-cloud/overview · https://docs.cognee.ai/python-api/forget
- Letta：用当前 letta-code 源码和发行，不把已退役 v1 server 的图/向量记忆、SDK 及星数归入当前 MemFS。Git 文件删除不等于历史擦除。https://github.com/letta-ai/letta-code · https://docs.letta.com/concepts/memfs · https://docs.letta.com/pricing
- LangMem：MIT Python 库，命名空间不是 ACL，BaseStore 的 InMemoryStore 非持久。PyPI 0.0.30 日期仅精确到日，GitHub 无正式 Release。https://github.com/langchain-ai/langmem · https://pypi.org/project/langmem/ · https://langchain-ai.github.io/langmem/guides/dynamically_configure_namespaces/

所有产品详细来源在分类数据 sources；未确认的绑卡、SDK、时序语义等保持未知或部分支持。没有以自建等同离线推理。所有新产品未找到已核实可用于公开展示的精确 Logo，本批沿用 Compare 默认站标；不把站标计为产品 Logo。

## 封面

遵循既有 category-cover-spec，浅紫灰点阵、白色记忆卡片、检索圆环及图节点，黑色线稿和柔和阴影，无字或品牌。与 cleaners、screen-recorders 原系列 320×174 静态并排检查：图案辨识清晰、边缘留白一致、未裁切；Inkscape 无法正确显示三图统一使用的 feDropShadow，检查副本禁用滤镜，原 SVG 保持既有滤镜。实际浏览器双语、1280/390px 及布局回归由 GitHub CI 核验，不宣称本地浏览器测试已执行。
