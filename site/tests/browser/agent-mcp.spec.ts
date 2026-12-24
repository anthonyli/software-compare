import { expect, test } from '@playwright/test';
import { Client, StreamableHTTPClientTransport } from '@modelcontextprotocol/client';

for (const protocolVersion of ['2026-07-28', '2025-11-25']) {
  test('SDK client can discover and search Compare over ' + protocolVersion, async ({ baseURL }) => {
    const client = new Client({ name: 'compare-test', version: '1.0.0' }, {
      supportedProtocolVersions: [protocolVersion],
      versionNegotiation: { mode: protocolVersion === '2026-07-28' ? { pin: protocolVersion } : 'legacy' },
    });
    try {
      await client.connect(new StreamableHTTPClientTransport(new URL('/api/mcp', baseURL)));
      const { tools } = await client.listTools();
      expect(tools.map(tool => tool.name)).toEqual(['search_software']);
      expect(tools[0].annotations).toMatchObject({ readOnlyHint: true, destructiveHint: false });
      const result = await client.callTool({ name: 'search_software', arguments: { query: 'Umami', lang: 'zh', limit: 1 } });
      expect(result.isError).not.toBe(true);
      expect(result.structuredContent).toEqual({ results: [{
        name: 'Umami',
        category: '网站统计',
        pricing_model: expect.any(String),
        summary: expect.any(String),
        url: 'https://compare.sangmu.me/p/web-analytics/umami/',
      }] });
      const en = await client.callTool({ name: 'search_software', arguments: { query: 'Umami', lang: 'en', limit: 1 } });
      expect(en.structuredContent).toMatchObject({ results: [{ category: 'Web analytics' }] });
      const included = await client.callTool({ name: 'search_software', arguments: { query: 'Is Umami listed?', lang: 'en', limit: 1 } });
      expect(included.isError).not.toBe(true);
      expect(included.structuredContent).toMatchObject({ results: [{ name: 'Umami', category: 'Web analytics' }] });
      for (const query of ['有收录Wise吗？', 'Wise 有收录嘛？']) {
        const wise = await client.callTool({ name: 'search_software', arguments: { query, lang: 'zh', limit: 1 } });
        expect(wise.isError).not.toBe(true);
        expect(wise.structuredContent).toMatchObject({ results: [{
          name: 'Wise', url: 'https://compare.sangmu.me/p/cross-border-transfers/wise/',
        }] });
      }
      for (const [query, lang, id] of [['WinDirStat 有收录嘛？', 'zh', 'windirstat'], ['Is ncdu listed?', 'en', 'ncdu']] as const) {
        const both = await client.callTool({ name: 'search_software', arguments: { query, lang, limit: 2 } });
        expect(both.isError).not.toBe(true);
        const links = (both.structuredContent as { results: { url: string }[] }).results.map(row => row.url);
        expect(links).toHaveLength(2);
        expect(new Set(links)).toEqual(new Set(['disk-space-analyzers', 'cleaners'].map(category => `https://compare.sangmu.me/p/${category}/${id}/`)));
        const one = await client.callTool({ name: 'search_software', arguments: { query, lang, limit: 1 } });
        expect(one.structuredContent).toMatchObject({ results: [{ url: links[0] }] });
      }
      const chinese = await client.callTool({ name: 'search_software', arguments: { query: '网站统计', limit: 2 } });
      expect(chinese.structuredContent).toMatchObject({ results: [{ category: '网站统计' }, { category: '网站统计' }] });
      for (const [query, lang, category] of [
        ['找几个支持自建的网站统计工具', 'zh', '网站统计'],
        ['Find some self-hosted web analytics tools', 'en', 'Web analytics'],
      ]) {
        const facet = await client.callTool({ name: 'search_software', arguments: { query, lang, limit: 8 } });
        expect(facet.isError).not.toBe(true);
        const output = facet.structuredContent as { results: Array<{ name: string; category: string }> };
        expect(output.results.every(row => row.category === category)).toBe(true);
        const names = output.results.map(row => row.name);
        expect(names).toEqual(expect.arrayContaining(['Umami', 'Matomo', 'GoatCounter']));
        expect(names).not.toContain('Cloudflare Web Analytics');
      }
      for (const [query, lang, category, slug, products] of [
        ['留存网页', 'zh', '网页离线存档', 'webpage-archiving', ['singlefile', 'monolith']],
        ['Preserve sources', 'en', 'Offline webpage archiving', 'webpage-archiving', ['singlefile', 'monolith']],
        ['录制访谈', 'zh', '录音工具', 'audio-recorders', ['audacity', 'audio-hijack']],
        ['Record an interview', 'en', 'Audio recorders', 'audio-recorders', ['audacity', 'audio-hijack']],
      ] as const) {
        const links = products.map(id => 'https://compare.sangmu.me/p/' + slug + '/' + id + '/');
        for (const limit of [1, 2]) {
          const role = await client.callTool({ name: 'search_software', arguments: { query, lang, limit } });
          expect(role.isError).not.toBe(true);
          expect(role.structuredContent).toMatchObject({ results: links.slice(0, limit).map(url => ({ url, category })) });
        }
      }
      const addedFilter = await client.callTool({ name: 'search_software', arguments: { query: 'preserve sources zzzwzzzznoresults' } });
      expect(addedFilter.structuredContent).toEqual({ results: [] });
      const empty = await client.callTool({ name: 'search_software', arguments: { query: 'zzzwzzzznoresults' } });
      expect(empty.structuredContent).toEqual({ results: [] });
      const invalid = await client.callTool({ name: 'search_software', arguments: { query: 'Umami', limit: 99 } }).catch(() => ({ isError: true }));
      expect(invalid.isError).toBe(true);
    } finally { await client.close(); }
  });
}

test('MCP rejects foreign origins and oversized requests', async ({ request }) => {
  const denied = await request.post('/api/mcp', { headers: { Origin: 'https://example.invalid' }, data: {} });
  expect(denied.status()).toBe(403);
  const tooBig = await request.post('/api/mcp', { headers: { Accept: 'application/json, text/event-stream' }, data: { oversized: 'a'.repeat(9000) } });
  expect(tooBig.status()).toBe(413);
  expect(tooBig.headers()['set-cookie']).toBeUndefined();
});

test('website offers a bilingual, copyable AI Agent setup on desktop and mobile', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  for (const width of [1280, 390, 320]) {
    await page.setViewportSize({ width, height: 850 });
    await page.goto('/');
    await page.getByRole('button', { name: '中文', exact: true }).click();
    await expect(page.locator('main a[href="/ai-agent/"]')).toHaveCount(0);
    const nav = page.locator('header').getByRole('link', { name: 'Agent 接入' });
    await expect(nav).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    await nav.click();
    await expect(nav).toHaveAttribute('aria-current', 'page');
    await expect(page).toHaveURL(/\/ai-agent\/$/);
    await expect(page.getByRole('heading', { name: 'AI Agent 接入', exact: true })).toBeVisible();
    await expect(page.locator('#compare-mcp-url')).toHaveText(/\/api\/mcp$/);
    await page.getByRole('button', { name: '复制地址' }).click();
    await expect(page.getByRole('status')).toHaveText('地址已复制。');
    expect(await page.evaluate(() => navigator.clipboard.readText())).toMatch(/\/api\/mcp$/);
    await page.getByRole('button', { name: 'EN', exact: true }).click();
    await expect(page.getByRole('heading', { name: 'Connect an AI Agent', exact: true })).toBeVisible();
    await expect(page.locator('pre')).toContainText('codex mcp add compare --url ');
  }
});

test.describe('Agent setup without JavaScript', () => {
  test.use({ javaScriptEnabled: false });
  test('the MCP URL stays readable and copy is not offered before its handler is ready', async ({ page }) => {
    await page.goto('/ai-agent/');
    await expect(page.locator('#compare-mcp-url')).toBeVisible();
    await expect(page.locator('#compare-mcp-url')).toHaveText(/\/api\/mcp$/);
    await expect(page.locator('[data-copy-mcp]')).toBeDisabled();
  });
});

test('MCP returns verified LAN slicers with compatible-host notes', async ({ baseURL }) => {
  const client = new Client({ name: 'compare-slicer-agent-test', version: '1.0.0' });
  try {
    await client.connect(new StreamableHTTPClientTransport(new URL('/api/mcp', baseURL)));
    for (const [query, lang] of [
      ['找几个支持局域网传输的 3D 打印切片软件', 'zh'],
      ['find 3D print slicers that support LAN transfer', 'en'],
    ] as const) {
      const result = await client.callTool({ name: 'search_software', arguments: { query, lang, limit: 8 } });
      expect(result.isError).not.toBe(true);
      const { results } = result.structuredContent as { results: { name: string; summary: string }[] };
      expect(results.map(x => x.name)).toEqual(['FlashPrint 5', 'ideaMaker', 'OrcaSlicer', 'PrusaSlicer', 'Simplify3D']);
      const notes = new Map(results.map(x => [x.name, x.summary]));
      expect(notes.get('FlashPrint 5')).toContain('Adventurer 4/4 Lite');
      expect(notes.get('FlashPrint 5')).toContain(lang === 'en' ? 'compatible Flashforge' : '兼容闪铸');
      expect(notes.get('ideaMaker')).toContain('RaiseCloud');
      expect(notes.get('ideaMaker')).toContain(lang === 'en' ? 'same network' : '同一网络');
      expect(notes.get('OrcaSlicer')).toContain('OctoPrint');
      expect(notes.get('PrusaSlicer')).toContain('PrusaLink');
      expect(notes.get('PrusaSlicer')).toContain(lang === 'en' ? 'compatible' : '兼容');
      expect(notes.get('Simplify3D')).toContain('Snapmaker');
      expect(notes.get('Simplify3D')).toContain(lang === 'en' ? 'compatible Bambu Lab' : '兼容的 Bambu Lab');
    }
  } finally {
    await client.close();
  }
});
