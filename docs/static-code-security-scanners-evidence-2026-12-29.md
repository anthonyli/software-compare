# 静态代码安全扫描（SAST）官方来源核查 — 2026-12-29（Asia/Shanghai）

- Issue #1899：仅用源帖定位问题，不复制帖子断言。现有格式化/Lint、软件供应链漏洞（SCA）、AI 审查不替代第一方 SAST；逐项核查目录，无重复 product ID。
- Semgrep CE：官方 [licenses](https://docs.semgrep.dev/licensing)、[CE vs platform](https://docs.semgrep.dev/semgrep-pro-vs-oss)、[prerequisites](https://docs.semgrep.dev/prerequisites)、[metrics](https://docs.semgrep.dev/metrics)、[pricing](https://semgrep.dev/pricing/)。LGPL 引擎、SRL 官方内部使用规则、第三方规则、专有 Pro 分开；免费云平台与 CE 不混同；Intel Mac 1.182.x 末版原生包、Windows beta、Apple Silicon arm64。
- CodeQL：[CLI terms](https://github.com/github/codeql-cli-binaries/blob/main/LICENSE.md)、[CLI](https://docs.github.com/en/code-security/concepts/code-scanning/codeql/codeql-cli)、[languages](https://docs.github.com/en/code-security/concepts/code-scanning/codeql/codeql-code-scanning)、[pricing](https://github.com/security/plans)。免费非 GitHub 托管 OSI 源码可手工分析，自动化数据库生成在免费条款限 GitHub.com 托管维护的 OSI 项目；付费组织资格和许可单独。
- SonarQube Community Build：[license](https://www.sonarsource.com/license/)、[source available](https://www.sonarsource.com/open-source/source-available/)、[feature table](https://docs.sonarsource.com/sonarqube-community-build/feature-comparison-table)、[telemetry](https://docs.sonarsource.com/sonarqube-community-build/instance-administration/system-functions/telemetry)。LGPL server 与 SSALv1 捆绑分析器分开；整套不计 OSI 开源，主分支门禁、非 PR、非高级污点检测。
- Bandit：[source license](https://github.com/PyCQA/bandit/blob/main/LICENSE)、[configuration](https://bandit.readthedocs.io/en/latest/config.html)、[getting started](https://bandit.readthedocs.io/en/latest/start.html)。单 Python AST，SARIF extras。
- gosec：[official README](https://github.com/securego/gosec)、[formatter](https://github.com/securego/gosec/blob/master/report/formatter.go)，Go AST/SSA，SARIF、可选 AI 外部服务独立；不扫描任何真实代码。
- Brakeman：[license](https://github.com/presidentbeef/brakeman/blob/main/LICENSE.md)、[copying](https://github.com/presidentbeef/brakeman/blob/main/COPYING.md)、[options](https://github.com/presidentbeef/brakeman/blob/main/OPTIONS.md)。许可证明确自有软件分析可免费，商用分发/托管/增值服务需另获商业授权；非全 MIT。
- GitHub `releases/latest` 精确核对 6 款 Release 及 UTC published_at 转 UTC+8。CodeQL 采用 CLI 二进制仓库，查询库不充当 CLI license。
- Logo：Brakeman 官网内容许可明确排除灯笼；CodeQL 条款排除商标 Logo 权利，Sonar 商标指引需特定标示，Semgrep/Bandit/gosec 未核得可用于本站的小图明确权利；默认站标，不计真实 Logo。
- 信息基于官方文档、代码许可及正式发行；不安装、不执行扫描，不试探外部目标，不上传源代码或报告，不声称运行性能、检测率或线上验收。价格未核实项如实留空/询价。
