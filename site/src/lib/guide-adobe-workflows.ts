// SPDX-License-Identifier: Apache-2.0
export const adobeGuideSlug = "adobe-workflow-alternatives";
export const adobeGuidePath = `/guides/${adobeGuideSlug}/`;
export const adobeGuideTitle = {
  zh: "Adobe 替代怎么选？从 8 个工作流开始",
  en: "Adobe alternatives: choose by 8 creative workflows",
};
export const adobeGuideDescription = {
  zh: "从 Photoshop 修图、Illustrator 矢量到 Premiere 剪辑和 Audition 音频，按任务找开源替代，核对交付格式与迁移边界。",
  en: "Find open-source alternatives for eight Adobe workflows, from Photoshop and Illustrator to Premiere and Audition. Check the format and migration limits before switching.",
};
type Copy = { zh: string; en: string };
type Link = { category: string; id: string; role: Copy };
type Workflow = {
  key: string;
  adobe: string;
  task: Copy;
  choices: Link[];
  check: Copy;
  sources: { href: string; label: Copy }[];
};
const source = (href: string, zh: string, en: string) => ({ href, label: { zh, en } });
export const adobeWorkflows: Workflow[] = [
  { key: "photoshop", adobe: "Photoshop", task: { zh: "修图与图层", en: "Photo and layer editing" },
    choices: [
      { category: "image-editors", id: "gimp", role: { zh: "综合修图", en: "General image editing" } },
      { category: "image-editors", id: "krita", role: { zh: "数字绘画", en: "Digital painting" } },
    ],
    check: { zh: "先用一份 PSD 副本检查图层、蒙版、混合模式与文字，导回原编辑器比对。GIMP 的 PSD 导出说明指出混合模式不能全部一一映射；保留原文件和扁平参考图。",
      en: "Test a PSD copy: check layers, masks, blending and text, then reopen and compare. GIMP documents differences between blending modes. Keep the original and a flattened reference." },
    sources: [source("https://docs.gimp.org/3.2/en/file-psd-export.html", "GIMP PSD 导出说明", "GIMP PSD export documentation"), source("https://krita.org/en/", "Krita 绘画", "Krita painting")],
  },
  { key: "illustrator", adobe: "Illustrator", task: { zh: "矢量插画与图标", en: "Vector illustrations and icons" },
    choices: [{ category: "vector-graphics", id: "inkscape", role: { zh: "SVG 矢量工作流", en: "SVG vector workflow" } }],
    check: { zh: "以 SVG 副本交换，检查字体、路径、渐变、裁切和印刷色彩。能导入部分 AI/PDF 不等于原生 AI 文件无损往返。",
      en: "Exchange an SVG copy and check fonts, paths, gradients, clipping and print colors. Importing some AI/PDF files is not a universal AI round trip." },
    sources: [source("https://wiki.inkscape.org/wiki/Inkscape_for_Adobe_Illustrator_users", "Inkscape 迁移说明", "Inkscape migration notes")],
  },
  { key: "lightroom", adobe: "Lightroom Classic", task: { zh: "RAW 显影与照片管理", en: "RAW development and photo management" },
    choices: [
      { category: "photo-management", id: "darktable", role: { zh: "RAW 显影", en: "RAW development" } },
      { category: "photo-management", id: "digikam", role: { zh: "照片组织", en: "Photo organization" } },
    ],
    check: { zh: "复制少量 RAW 与 XMP，检查评分、标签和显影结果。darktable 可读取部分 Lightroom XMP 信息，但处理引擎不同，不能保证调整参数、目录和预设全部迁移。",
      en: "Copy a few RAW files and their XMP sidecars; compare ratings, tags and rendered images. darktable imports some Lightroom XMP information, but different processing engines preclude guaranteed transfer of adjustments, libraries and presets." },
    sources: [source("https://docs.darktable.org/usermanual/5.8/en/overview/sidecar-files/sidecar-import/", "darktable XMP 导入", "darktable XMP import"), source("https://www.digikam.org/about/", "digiKam 照片管理", "digiKam photo management")],
  },
  { key: "premiere", adobe: "Premiere Pro", task: { zh: "时间轴剪辑与字幕", en: "Timeline editing and captions" },
    choices: [
      { category: "video-editors", id: "kdenlive", role: { zh: "时间轴剪辑", en: "Timeline editing" } },
      { category: "video-editors", id: "losslesscut", role: { zh: "快速裁切", en: "Fast trimming" } },
    ],
    check: { zh: "用短项目验证帧率、素材重链接、字幕、代理和输出；把源素材与工程一起保留。不要假设 PRPROJ、第三方效果能直接迁移；裁切工具也不等于完整多轨剪辑。",
      en: "Try a short project and verify frame rate, linked media, subtitles, proxies and export. Keep source assets with the project. Do not assume PRPROJ or third-party effects transfer directly; fast trimming is not full timeline editing." },
    sources: [source("https://docs.kdenlive.org/en/project_and_asset_management/project_settings.html", "Kdenlive 项目设置", "Kdenlive project settings"), source("https://github.com/mifi/lossless-cut", "LosslessCut 说明", "LosslessCut documentation")],
  },
  { key: "after-effects", adobe: "After Effects", task: { zh: "合成与动效", en: "Compositing and motion" },
    choices: [
      { category: "compositing", id: "natron", role: { zh: "节点合成", en: "Node compositing" } },
      { category: "animation-2d", id: "synfig", role: { zh: "二维动画", en: "2D animation" } },
      { category: "animation-3d", id: "blender", role: { zh: "三维制作", en: "3D creation" } },
    ],
    check: { zh: "把一个镜头单独重建，保留素材和带透明通道的参考输出，检查色彩与遮罩。Natron 使用节点并引用素材文件；不要把节点效果、表达式、插件或 AEP 工程当成可直接互通。",
      en: "Rebuild one shot, keeping the sources and an alpha reference; compare color and masks. Natron uses nodes and references source media. Do not assume effects, expressions, plug-ins or AEP projects interchange." },
    sources: [source("https://natron.readthedocs.io/en/rb-2.5/guide/getstarted-about-mainconcepts.html", "Natron 节点与素材", "Natron nodes and source media"), source("https://www.synfig.org/", "Synfig 二维动画", "Synfig 2D animation"), source("https://www.blender.org/features/", "Blender 功能", "Blender features")],
  },
  { key: "indesign", adobe: "InDesign", task: { zh: "书刊与印前排版", en: "Print and publication layout" },
    choices: [{ category: "desktop-publishing", id: "scribus", role: { zh: "桌面出版", en: "Desktop publishing" } }],
    check: { zh: "另存 IDML 与参考 PDF，用副本核对每页字体、溢文、链接图像、出血和印刷 PDF。Scribus 的 IDML 导入器不是 INDD 原生编辑或双向无损交换保证。",
      en: "Save IDML and a reference PDF; review fonts, overset text, linked images, bleed and print PDF on every page. Scribus has an IDML importer, not a guarantee of native INDD editing or lossless interchange." },
    sources: [source("https://github.com/scribusproject/scribus/blob/Version16x/scribus/plugins/import/idml/importidmlplugin.cpp", "Scribus 1.6 系列 IDML 导入源码", "Scribus 1.6-series IDML import source")],
  },
  { key: "acrobat", adobe: "Acrobat", task: { zh: "阅读、页面整理与 OCR", en: "Reading, page organization and OCR" },
    choices: [
      { category: "pdf-tools", id: "pdfsam", role: { zh: "拆分合并（Basic）", en: "Split and merge (Basic)" } },
      { category: "pdf-tools", id: "naps2", role: { zh: "扫描与 OCR", en: "Scanning and OCR" } },
      { category: "pdf-tools", id: "okular", role: { zh: "阅读与标注", en: "Reading and annotation" } },
    ],
    check: { zh: "明确是整理页面、扫描识别、修改正文，还是证书签名。选一份有扫描页、可搜索文字和表单的副本逐项验证；PDFsam Basic 的拆分合并不是全文编辑，也不要把签章图像当作数字证书签名。",
      en: "Decide whether you need page operations, OCR, text editing or certificate signatures. Check a copy containing scanned pages, searchable text and forms. PDFsam Basic page operations are not full text editing; a signature image is not a certificate signature." },
    sources: [source("https://pdfsam.org/pdfsam-basic/", "PDFsam Basic 功能", "PDFsam Basic features"), source("https://www.naps2.com/doc/ocr", "NAPS2 OCR", "NAPS2 OCR"), source("https://okular.kde.org/", "Okular 文档阅读", "Okular document viewer")],
  },
  { key: "audition", adobe: "Audition", task: { zh: "录音、波形剪辑与多轨混音", en: "Recording, waveform edits and multitrack mixing" },
    choices: [
      { category: "audio-editors", id: "audacity", role: { zh: "录音与波形编辑", en: "Recording and waveform editing" } },
      { category: "audio-editors", id: "ardour", role: { zh: "多轨工程", en: "Multitrack sessions" } },
    ],
    check: { zh: "区分可继续编辑的工程与音频成品。Audacity 保存 AUP3；需要跨软件继续混音时，另存同起点的分轨 WAV，并验证时长、同步、效果与路由。不能保证 SESX 和插件迁移。Ardour 源码免费，官方完整预编译版需要付费获取；部分 Linux 发行版仓库提供免费构建。",
      en: "Separate editable projects from audio exports. Audacity saves AUP3 projects; for continued mixing in another app, export aligned WAV stems and verify duration, sync, effects and routing. SESX and plug-in transfer are not guaranteed. Ardour source is free; the full ready-to-run vendor download is paid, while some Linux distribution repositories provide free builds." },
    sources: [
      source("https://support.audacityteam.org/basics/saving-and-exporting-projects", "Audacity 保存和导出", "Audacity save and export"),
      source("https://manual.ardour.org/working-with-sessions/interchange-with-other-daws/stem-exports/", "Ardour 分轨导出", "Ardour stem export"),
      source("https://ardour.org/faq.html", "Ardour 免费源码与下载说明", "Ardour source and download FAQ"),
    ],
  },
];
