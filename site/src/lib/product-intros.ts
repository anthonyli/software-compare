// SPDX-License-Identifier: Apache-2.0
// The catalog keeps one shared summary. Detail pages can answer different
// questions about the same product using the sources in each category.
export const productIntros: Partial<Record<string, { zh: string; en: string }>> = {
  "/p/pdf-tools/sumatra-pdf/": {
    "zh": "Windows 版 Sumatra PDF 支持高亮和批注，选中文字后按 A 即可高亮。要改写原文，需另用 PDF 编辑器。",
    "en": "Sumatra PDF for Windows lets you add notes and highlights. Select text and press A to highlight it. To rewrite the text, use a PDF editor."
  },
  "/p/ebook-readers/sumatra-pdf/": {
    "zh": "用 Sumatra PDF 离线阅读未加密的 EPUB、MOBI 电子书和 CBZ、CBR 漫画。支持 Windows、macOS 和 Linux。",
    "en": "Read DRM-free EPUB and MOBI ebooks and CBZ or CBR comics offline with Sumatra PDF on Windows, macOS and Linux."
  },
  "/p/application-firewalls/lulu/": {
    "zh": "用 LuLu 控制 Mac 应用的出站连接。收到提示时，可以对整个应用设定规则，也可以只允许或阻止它连接某个地址。LuLu 不扫描本地文件中的病毒。",
    "en": "LuLu lets you control outgoing connections on your Mac. When prompted, allow or block access for the whole app or just one destination. LuLu does not scan local files for viruses."
  },
  "/p/application-firewalls/opensnitch/": {
    "zh": "OpenSnitch 会在 Linux 应用尝试建立未知出站连接时询问是否放行。还可以在图形界面里管理 nftables 系统防火墙规则。它过滤网络连接，不扫描下载的文件。",
    "en": "OpenSnitch prompts you about unfamiliar outgoing connections from Linux apps. Its graphical interface also lets you manage nftables firewall rules. It filters network connections, not downloaded files."
  },
  "/p/application-firewalls/portmaster/": {
    "zh": "用 Portmaster 实时查看每个应用连接了哪些地址。可以单独拦截某条连接，也可以为一个应用或整台设备设置联网规则。隐私过滤和加密 DNS 不等于病毒扫描。",
    "en": "See which hosts each app contacts in real time with Portmaster. Block one connection or set rules for an individual app or the whole device. Privacy filtering and encrypted DNS do not scan files for viruses."
  }
};
