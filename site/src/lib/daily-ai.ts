// SPDX-License-Identifier: Apache-2.0
export const dailyAi = [
  {
    id: "julius", name: "Julius AI", roles: ["data-analyst", "researcher", "cycling-coach"],
    quota: { zh: "免费账户 · 每日积分", en: "Free account · daily credits" },
    description: { zh: "上传一份示例表格，让它按组汇总、画出趋势，再检查图表用到的列。免费用户每天返回 Julius 时获得积分，余额在账户内查看。", en: "Upload a sample spreadsheet, ask for a grouped summary or trend chart, and check the columns behind it. Free users receive refresh credits when they return each day." },
    url: "https://julius.ai/", source: "https://julius.ai/pricing",
  },
  {
    id: "trae", name: "TRAE CN", roles: ["indie-developer", "mobile-developer", "qa-engineer", "cli-author", "database-admin", "systems-admin", "data-analyst"],
    quota: { zh: "100 积分 · 每日签到", en: "100 credits · daily check-in" },
    description: { zh: "用内置 AI 修改代码、解释报错。免费用户在 TRAE 内签到可领积分，每笔有效期为 31 个自然日。", en: "Use the built-in models to edit code or explain errors. Check in from a free account to collect 100 credits valid for 31 calendar days." },
    url: "https://www.trae.cn/", source: "https://docs.trae.cn/ide_plans-and-billing",
  },
  {
    id: "modelscope", name: "ModelScope · 魔搭社区", roles: ["indie-developer", "ai-developer"],
    quota: { zh: "200 魔粒 · 每日登录", en: "200 Magicubes · daily login" },
    description: { zh: "试跑模型推理。每天登录后自动到账，使用前需完善个人信息并验证邮箱。", en: "Test model inference. Sign in each day to receive credits. Complete your profile and verify your email before use." },
    url: "https://www.modelscope.cn/magicube/usage?tab=earn", source: "https://modelscope.cn/posts/435591",
  },
  {
    id: "cloudflare", name: "Cloudflare Workers AI", roles: ["indie-developer", "ai-developer", "site-operator"],
    quota: { zh: "10,000 Neurons · 自动刷新", en: "10,000 Neurons · daily reset" },
    description: { zh: "给应用接入模型推理。免费档每天北京时间 08:00 重置，不同模型耗量不同，部分模型仅限付费。", en: "Add inference to an app. The free allowance resets at 00:00 UTC. Costs vary by model and some require billing." },
    url: "https://dash.cloudflare.com/", source: "https://developers.cloudflare.com/workers-ai/platform/pricing/",
  },
  {
    id: "nightcafe", name: "NightCafe", roles: ["animator", "model-artist", "visual-designer", "content-creator", "photographer", "video-editor"],
    quota: { zh: "5 积分 · 每日手动领", en: "5 credits · claim daily" },
    description: { zh: "为海报或视频封面试构图。登录后打开通知收件箱，点击 Claim 领取，错过当天无法补领。", en: "Explore compositions for posters or covers. Open the notification inbox and select Claim. Missed days cannot be claimed later." },
    url: "https://creator.nightcafe.studio/", source: "https://help.nightcafe.studio/portal/en/kb/articles/free-credits-questions",
  },
  {
    id: "seaart", name: "SeaArt", roles: ["photographer", "visual-designer", "animator", "model-artist"],
    quota: { zh: "130 体力 · 自动刷新", en: "130 Stamina · daily reset" },
    description: { zh: "用不同画风试做一组设计草图。免费账户每天恢复体力，当天有效，每次消耗随模型和设置变化。", en: "Try several art directions for a draft. Free Stamina refreshes daily and expires that day. Cost varies with the model and settings." },
    url: "https://www.seaart.ai/", source: "https://www.seaart.ai/mall",
  },
  {
    id: "suno", name: "Suno", roles: ["podcaster", "content-creator", "video-editor", "music-producer"],
    quota: { zh: "补至 50 积分 · 自动刷新", en: "Refills to 50 credits daily" },
    description: { zh: "试听片头曲或配乐小样。免费账户每天补至 50 积分，免费生成的歌曲限个人非商业使用。", en: "Audition a theme tune or backing track. The free balance resets to 50 each day. Free-plan songs are for personal, non-commercial use." },
    url: "https://suno.com/create", source: "https://help.suno.com/en/articles/9601601",
  },
  {
    id: "duckai", name: "Duck.ai", roles: ["data-analyst", "privacy-first", "educator", "support-specialist", "researcher", "publisher", "translator", "cycling-coach", "field-guide"],
    quota: { zh: "每日对话限额 · 次数浮动", en: "Daily chat limit · variable" },
    description: { zh: "把公开阅读材料改写成提纲或练习题。通过匿名化的在线对话使用，免费用量取决于模型和提问。", en: "Turn public readings into outlines or exercises in an anonymized online chat. Free usage varies with the model and prompt." },
    url: "https://duck.ai/", source: "https://duckduckgo.com/duckduckgo-help-pages/duckai/usage-limits",
  },
  {
    id: "openrouter", name: "OpenRouter", roles: ["indie-developer", "mobile-developer", "qa-engineer", "cli-author", "ai-developer", "site-operator", "systems-admin", "database-admin", "data-analyst"],
    quota: { zh: "免费模型 · 每日 50 次请求", en: "Free variants · 50 requests per day" },
    description: { zh: "用同一组样例比较模型输出。未充值账户选择名称以 :free 结尾的模型即可使用，失败的请求也计入每日限额。", en: "Compare model outputs on the same examples. Choose a :free variant on an unfunded account. Failed requests also count toward the daily cap." },
    url: "https://openrouter.ai/collections/free-models", source: "https://openrouter.ai/collections/free-models",
  },
  {
    id: "huggingface", name: "Hugging Face ZeroGPU", roles: ["ai-developer", "visual-designer", "photographer", "animator", "model-artist", "podcaster", "music-producer", "video-editor", "content-creator", "researcher", "translator"],
    quota: { zh: "免费账户 · 每日 5 分钟 GPU", en: "Free account · 5 GPU minutes daily" },
    description: { zh: "在 ZeroGPU 演示中试跑图像、音频或语言模型。用量按实际 GPU 时间计算，从首次使用起 24 小时后恢复。", en: "Try image, audio or language model demos on ZeroGPU Spaces. Quota measures GPU time and resets 24 hours after first use." },
    url: "https://huggingface.co/spaces?filter=zerogpu", source: "https://huggingface.co/docs/hub/spaces-zerogpu",
  },
  {
    id: "poe", name: "Poe", roles: ["educator", "support-specialist", "researcher", "publisher", "translator", "cycling-coach", "field-guide", "podcaster", "music-producer"],
    quota: { zh: "免费点数 · 每 24 小时刷新", en: "Free points · reset every 24 hours" },
    description: { zh: "让两个助手分别起草提纲或改写一段说明，再对照措辞。每个助手的点数消耗可在对话页查看，免费点数当天有效。", en: "Compare outlines or rewrites from different bots. Each bot lists its point cost. Unused daily points expire." },
    url: "https://poe.com/", source: "https://help.poe.com/hc/en-us/articles/19944206309524-Poe-FAQs",
  },
];

// Free chat and local software have different limits from daily allowances.
export const otherFreeAi = [
  {
    id: "deepseek", name: "DeepSeek", roles: ["data-analyst", "database-admin", "site-operator", "publisher", "field-guide", "translator", "educator", "cycling-coach", "researcher", "support-specialist"],
    quota: { zh: "免费聊天 · API 单独计费", en: "Free chat · API billed separately" },
    description: { zh: "用聊天版梳理一段说明，或让它逐步解释公式和 SQL。适合直接提问，无需配置 API。", en: "Use the chat interface to structure notes or work through a formula or SQL query, without configuring an API." },
    url: "https://chat.deepseek.com/", source: "/p/ai-assistants/deepseek/",
  },
  {
    id: "ollama", name: "Ollama", roles: ["data-analyst", "privacy-first", "indie-developer", "database-admin", "systems-admin", "mobile-developer", "cli-author", "qa-engineer", "ai-developer"],
    quota: { zh: "本地模型 · 自备硬件", en: "Local models · own hardware" },
    description: { zh: "下载适合电脑内存的模型，在本机解释代码或整理笔记。本地推理使用自己的算力，模型授权单独查看。", en: "Run a model sized for your computer to explain code or organize notes. Local inference uses your hardware. Check the model’s license." },
    url: "https://ollama.com/", source: "/p/ai-assistants/ollama/",
  },
  {
    id: "buzz", name: "Buzz", roles: ["privacy-first", "researcher", "educator", "podcaster", "video-editor", "translator", "music-producer", "content-creator"],
    quota: { zh: "本地转录 · 开源免费", en: "Local transcription · open source" },
    description: { zh: "把采访、课程或排练录音转成可校对的文字稿。选择本地 Whisper 后端，下载模型后可离线处理。", en: "Transcribe an interview, lesson or rehearsal. Choose a local Whisper backend and download its model for offline use." },
    url: "https://buzzcaptions.com/", source: "/p/transcription-tools/buzz/",
  },
  {
    id: "comfyui", name: "ComfyUI", roles: ["visual-designer", "model-artist", "animator", "photographer", "content-creator", "video-editor"],
    quota: { zh: "本地生图 · 自备模型", en: "Local generation · own models" },
    description: { zh: "固定构图，只换提示词或采样参数来试不同画面。自托管使用本地硬件，模型和外部服务另有使用条件。", en: "Keep the composition fixed while varying prompts or sampling settings. Self-hosted runs use your hardware. Models and third-party services have their own terms." },
    url: "https://www.comfy.org/", source: "/p/ai-image-workflows/comfyui/",
  },
];
