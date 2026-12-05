import { test, expect } from '@playwright/test';
import { Client, StreamableHTTPClientTransport } from '@modelcontextprotocol/client';

const href = '/p/web-analytics/openpanel-analytics/';
test('OpenPanel is found by the verified self-hosting MCP facet', async ({ baseURL }) => {
  const client = new Client({ name: 'compare-openpanel-test', version: '1.0.0' });
  try {
    await client.connect(new StreamableHTTPClientTransport(new URL('/api/mcp', baseURL)));
    const r = await client.callTool({ name: 'search_software', arguments: { query: '找几个支持自建的网站统计工具', lang: 'zh', limit: 8 } });
    expect(r.isError).not.toBe(true);
    const output = r.structuredContent as { results: Array<{ name: string; url: string }> };
    expect(output.results).toEqual(expect.arrayContaining([
      expect.objectContaining({ name: 'OpenPanel Analytics', url: 'https://compare.sangmu.me' + href }),
      expect.objectContaining({ name: 'Umami' }),
    ]));
    expect(output.results.map(row => row.name)).not.toContain('Cloudflare Web Analytics');
  } finally { await client.close(); }
});

for (const width of [1280, 390]) {
  test(`OpenPanel displays verified billing and replay limits at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/c/web-analytics/');
    const list = page.locator(width === 1280 ? '#matrix' : '#card-list');
    await list.locator(`a[href="${href}"]:visible`).first().click();
    for (const [lang, price, replay] of [
      ['zh-CN', '月付 2.50 美元或年付 25 美元', '回放保留 30 天'],
      ['en', 'USD 2.50 billed monthly or USD 25 billed yearly', '30-day retention'],
    ]) {
      const cssLang = lang === 'en' ? 'en' : 'zh';
      await page.locator(`[data-lang="${lang}"]`).click();
      await expect(page.locator(`.price-panel .t-${cssLang}`).filter({ hasText: price })).toBeVisible();
      await expect(page.locator('.feature-row').last().locator(`p .t-${cssLang}`)).toContainText(replay);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    }
  });
}
