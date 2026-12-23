// SPDX-License-Identifier: Apache-2.0
import type { Guide } from "./guide-types";

export const pdfGuide: Guide = {
  slug: "free-pdf-alternatives",
  category: "pdf-tools",
  title: {
    zh: "编辑、合并、OCR 与压缩，4 款免费 PDF 工具怎么选？",
    en: "4 Free PDF Tools to Edit, Merge, Run OCR and Compress",
  },
  description: {
    zh: "寻找 Acrobat 或 PDF Candy 的免费替代品？按任务对比 PDFgear、PDFsam Basic、NAPS2 和 PDF24，看看哪些操作能离线完成。",
    en: "Find free alternatives to Adobe Acrobat and PDF Candy. Compare PDFgear, PDFsam Basic, NAPS2 and PDF24 and see which tasks work offline.",
  },
  intro: {
    zh: "如果只需批注、填表或签名，免费的 Acrobat Reader 就够用。要改一行字，先试试能否选中原文。整页都是扫描图片时，先看下面的文字识别方案。",
    en: "Free Acrobat Reader covers comments, forms and signatures. To fix a line of text, try selecting the words first. If the whole page is a scanned image, start with the OCR option below.",
  },
  shortcut: { zh: "编辑与合并 PDF", en: "Edit or merge PDFs" },
  topic: { zh: "PDF 工具", en: "PDF tools" },
  relatedIds: ["adobe-acrobat", "pdfgear", "pdfsam", "naps2", "pdf24", "libreoffice", "ilovepdf"],
  picks: [
    {
      id: "pdfgear",
      task: { zh: "改正文里的错字", en: "Fix a typo in the original text" },
      how: {
        zh: "在 Windows 版 PDFgear 中打开 PDF，直接编辑原有文字，按需调整字体和字号，再另存一份。",
        en: "Open the PDF in PDFgear for Windows, edit the existing text, adjust the font and size if needed, then save a copy.",
      },
      limit: {
        zh: "这套步骤适用于文字版 PDF。改完长句后，检查换行和表格是否错位。",
        en: "Use this for text-based PDFs. Check line breaks and table alignment after replacing a long sentence.",
      },
      source: "https://www.pdfgear.com/pdfgear-for-windows/index.htm",
    },
    {
      id: "pdfsam",
      task: { zh: "离线合并指定页", en: "Merge selected pages offline" },
      how: {
        zh: "在 PDFsam Basic 的「合并」里添加文件，分别填写要保留的页码。例如从第一份取第 1–3 页，再接上第二份的第 5 页。",
        en: "Add files to Merge in PDFsam Basic and set the page range for each. For example, take pages 1–3 from the first file and page 5 from the second.",
      },
      limit: {
        zh: "Basic 版在电脑上处理页面，文件无需上传。要修改页内文字，还得用文字编辑工具。",
        en: "Basic works on your computer without uploading files. To change the wording on a page, use a PDF text editor.",
      },
      source: "https://pdfsam.org/pdfsam-basic/",
    },
    {
      id: "naps2",
      task: { zh: "让扫描件可以搜索", en: "Make a scan searchable with OCR" },
      how: {
        zh: "在 NAPS2 的 OCR 设置中下载并选好文档语言，开启文字识别后保存为 PDF。重新打开，搜一个人名检查效果。",
        en: "In NAPS2, download and select the document language under OCR. Enable searchable PDFs, save the file, then reopen it and search for a name.",
      },
      limit: {
        zh: "识别出的文字可供搜索，页面仍保留扫描图像。原稿模糊时，建议用 300 dpi 重新扫描并核对数字。",
        en: "OCR adds searchable text while keeping the page image. For blurry scans, try scanning again at 300 dpi and double-check the numbers.",
      },
      source: "https://www.naps2.com/doc/ocr",
    },
    {
      id: "pdf24",
      task: { zh: "缩小邮件附件", en: "Shrink an email attachment" },
      how: {
        zh: "把文件拖到 PDF24 的在线压缩页面，调整图片质量并压缩。下载后检查文件大小和小字是否清晰。",
        en: "Drop the file into PDF24’s online compressor, adjust image quality and compress it. Download the result and check the file size and fine print.",
      },
      limit: {
        zh: "在线版会把文件传到服务器。需要留在本机的文件请跳过这一步。纯文字 PDF 通常能节省的空间较少。",
        en: "The web tool uploads your file to a server. Skip it for files that must stay on your device. Text-only PDFs usually shrink less.",
      },
      source: "https://tools.pdf24.org/en/compress-pdf",
    },
  ],
};
