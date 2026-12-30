# 规范 15 款已证实免费工具的筛选标签（#1971）
`pricing_model` 的自由文本曾使用「免费开源」；首页免费计数、免费标签及筛选统一使用「完全免费」。本批只将六个相邻类别中现有价格摘要明确本体免费、开源证据完整的 15 个唯一 ID 规范为「完全免费」。许可仍以独立的 open_source、license 字段和原始资料展示；价格、免费限制、版本、平台、核验日期与全部来源保持一致。

| 分类 | 规范的产品 |
| --- | --- |
| 窗口布局 | Rectangle、Amethyst、Loop、AeroSpace、yabai |
| 显示器控制 | MonitorControl |
| 防休眠 | KeepingYouAwake |
| 硬件监控 | Libre Hardware Monitor、btop、Glances、Mission Center |
| 菜单栏日历 | Itsycal、MeetingBar |
| 输入源切换 | Input Source Pro、LockIME |

Rectangle 免费标准版和另一款 Pro 分开；AeroSpace 仍为公开 Beta；MeetingBar 自愿支持不等于付费门槛。保持 BrightIntosh 商店付费/源码构建、BetterDisplay 商用需付费、HWiNFO 商用限制、System Stats 云服务、Lungo、Calendar 366 等现有边界。KeyboardHolder 仅为现有「免费」标签，未核实完整许可和是否所有功能长期免费，不在批内。macOS 内置基线不凭此批将系统价格归为免费。未进行价格重采集或安装实测。

## 另项：AlDente Free 许可边界（#1972）
2026-12-30 核对官方 [价格页](https://apphousekitchen.com/aldente-overview/pricing/)（Free 基础限充/手动放电；Pro 原标价 €11.49/年、€23.99 买断）与 [许可证入口](https://apphousekitchen.com/licence-agreements/) 当前链接的 [Free 许可 PDF](https://apphousekitchen.com/wp-content/uploads/2025/03/AlDente-Free-License.pdf)。PDF 第 2、4 节将许可定位为评估、时间不限，同时提及商用；不能将此推断为长期生产用途不受限，也不应将 Free 误写成有限天数的试用。补充免费档及价格说明的用途备注；不修改实际价格、日期、功能或判断条款法律效力。未登录、安装或验证执行行为。

## 另项：终端开发与终端模拟器（#1973）
三个分类原先首页的「完全免费」计数均为 0。源码中桌面矩阵与移动卡片只把价格模型等于「完全免费」的行标记免费，而以下 43 款已核对本体或核心库免费的工具使用「免费开源」。
- CLI 开发框架 21/21 款：Cobra、Clap、Commander、Click、Typer、oclif、Swift Argument Parser、picocli、System.CommandLine、Cyclopts、Spectre.Console.Cli、urfave/cli、Clikt、argparse、Yargs、argh、Kong、Thor、CLI11、Python Fire、cxxopts。
- TUI 开发框架 12/12 款：Bubble Tea、Ratatui、Textual、Terminal.Gui、Spectre.Console、Ink、tview、prompt-toolkit、Urwid、Notcurses、OpenTUI、Lanterna。
- 桌面终端 10/12 款：Kaku、Ghostty、WezTerm、iTerm2、Alacritty、kitty、Rio、Tabby、Windows Terminal、Konsole。
现有数据已记录每款核心许可证、官方版本和依赖边界。本体免费不代表第三方 AI 服务、商店分发、构建、托管或部署免费；Kaku 的可选 AI 服务费用、Textual Serve 托管及 OpenTUI 的 FFmpeg 分发许可均保留原文。Warp 保留免费增值，macOS Terminal 保留系统内置。仅调整价格展示枚举，不把 CLI 参数解析、TUI 控件库和终端宿主混为一类，也不改变采集日期、官方证据、功能、产品 ID 或授权边界。
