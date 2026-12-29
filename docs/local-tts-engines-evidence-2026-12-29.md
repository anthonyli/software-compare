# 本地文本转语音模型与运行时证据（2026-12-29，北京时间）

关联 Issue #1894。仅阅读公开官方仓库、模型卡与文档，不生成、下载或试听音频，不使用真人声音，不安装模型、执行推理、做 M4 benchmark 或访问生产站。七个产品 ID 均未出现在收集时的 main。只比较本地语音合成软件与模型；非实时 Agent 框架、转写服务或音乐生成工具。

- Piper：[所维护项目](https://github.com/OHF-Voice/piper1-gpl) [v1.9.3](https://github.com/OHF-Voice/piper1-gpl/releases/tag/v1.9.3) [许可](https://github.com/OHF-Voice/piper1-gpl/blob/main/docs/LICENSING.md) [商用清单](https://github.com/OHF-Voice/piper1-gpl/blob/main/docs/COMMERCIAL_USE.md)。新 GPL 引擎与旧 MIT 仓库区分；独立音色的数据、微调基座和录音许可不能由代码许可推导。历史 Lessac 衍生限制需要沿版本链核实。Python 按句返回音频，拆分兼容模型支持更细粒度解码。
- Kokoro：[模型](https://huggingface.co/hexgrad/Kokoro-82M)、[独立中文权重](https://huggingface.co/hexgrad/Kokoro-82M-v1.1-zh)、[推理库](https://pypi.org/project/kokoro/)。82M 参数，权重 Apache-2.0；推理库 0.9.4 是包版本，不是模型版本。未把分段生成视为双向流式，不推断参考音色能力。
- Pocket TTS：[仓库](https://github.com/kyutai-labs/pocket-tts)、[v4.0.2](https://github.com/kyutai-labs/pocket-tts/releases/tag/v4.0.2)、[官方模型卡](https://huggingface.co/kyutai/pocket-tts)、[独立音色许可](https://huggingface.co/kyutai/tts-voices)。MIT 代码，模型卡 CC-BY-4.0、音色许可另外，需要署名等。README 列荷兰语，HF 模型卡列六种语言，未核得官方中文权重。CPU 优先设计，官方 M4 基准不是 Compare 实测。
- Fun-CosyVoice：[官方项目](https://github.com/QwenAudio/CosyVoice)、[3.0 0.5B 2512](https://huggingface.co/FunAudioLLM/Fun-CosyVoice3-0.5B-2512)，Apache-2.0 代码及指定模型；9 种语言、18+ 中文方言/口音、双向流设计；不保证 CPU 或 macOS 实时。
- Qwen3-TTS：[官方项目](https://github.com/QwenLM/Qwen3-TTS)、[0.6B Base](https://huggingface.co/Qwen/Qwen3-TTS-12Hz-0.6B-Base)、[PyPI 说明](https://pypi.org/project/qwen-tts/)。0.6B/1.7B 12Hz、十种语言；预置音色、参考声音与声音设计分别位于不同模型，指令控制随模型变动。只比较本地权重，不混用托管云 API 免费档。Apache 模型许可不等于真实人物声音使用授权。
- Coqui TTS：[Idiap 维护分支](https://github.com/idiap/coqui-ai-TTS)、[v0.29.0](https://github.com/idiap/coqui-ai-TTS/releases/tag/v0.29.0)、[模型清单](https://github.com/idiap/coqui-ai-TTS/blob/dev/TTS/.models.json)、[XTTS 限制](https://github.com/idiap/coqui-ai-TTS/discussions/216)。MPL-2.0 代码与各模型不同，XTTS-v2 CPML 非商用，未经授权不能对其生成内容作商用承诺。
- sherpa-onnx：[官方运行时](https://github.com/k2-fsa/sherpa-onnx)、[TTS C API](https://k2-fsa.github.io/sherpa/onnx/c-api/html/tts.html)、[v2.0.4](https://github.com/k2-fsa/sherpa-onnx/releases/tag/v2.0.4)、[依赖问题](https://github.com/k2-fsa/sherpa-onnx/issues/3731)。模型独立于运行时，具体版本和绑定依赖仍须审阅，避免推断 eSpeak 已经完全移除或所有模型都是 Apache-2.0。GitHub latest 指向 RKNN ASR 模型附件，运行时以版本化正式发行 v2.0.4 为准。

公开 GitHub API 暂时返回 403，未填造精确 Star/发行时刻；以直接官方版本页、模型卡或软件包版本记录代替，后续正常同步由项目既有流程进行。七款均先保留 Compare 默认站标，不计入真 Logo；不推断代码许可覆盖品牌素材。

### 补充：NeuTTS Mini 1（Issue #1921，2026-12-29 北京时间）

- [模型卡](https://huggingface.co/neuphonic/neutts-mini-1) 说明 9 语言、CPU / Apple Neural Engine、20 内置音色、词级时间戳及流式输出；基本 GGUF 54.1 + 24.5 MB，克隆编码器 49.2 MB，日语 107.3 MB，Apple 加速额外 122.1 MB。首次获取权重需要模型访问许可、账户及认证。语音参考必须获得本人授权。匿名计数可用 `NEUTTS_TELEMETRY=0` 关闭；不是无需联网即可首次下载。模型卡与当前 SDK 的数量有差异；2026-12-29 复核 [SDK VOICES.md](https://github.com/neuphonic/neutts/blob/main/neutts/voices/VOICES.md) 实际列 22 个（含中文 3 个、日语 2 个）；以安装版本清单为准。
- [当前许可证](https://github.com/neuphonic/neutts/blob/main/LICENSE) 2026-12-22 NeuTTS Open License 1.1 定义 100 万美元年收入门槛及法律实体关系，商业使用涵盖模型、衍生作品与输出，适用条件与官方授权另核。[第三方声明](https://github.com/neuphonic/neutts/blob/main/THIRD_PARTY_NOTICES.md) 区分 Apache-2.0 编码器、其他部分及 BSD-3-Clause 日语词典；不能把 NeuTTS-2E 的 Apache 模型版权扩展至 Mini 1、SDK、音色或商用输出。未核实对外产品标志的使用权限，继续使用站标。
- GitHub API 2026-12-29 19:35 CST：6790 stars，非归档，v2.0.0 Released 2026-12-22 14:13:12 UTC；[pyproject.toml](https://github.com/neuphonic/neutts/blob/main/pyproject.toml) 当前源码 2.0.1。未下载模型、安装运行时、克隆声音或测速。
