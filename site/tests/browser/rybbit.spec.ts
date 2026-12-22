import { expect, test } from '@playwright/test';
import { Client, StreamableHTTPClientTransport } from '@modelcontextprotocol/client';

test('Rybbit is discoverable as self-hosted analytics without hosted-only tools', async ({ baseURL }) => {
  const client=new Client({ name:'compare-rybbit-test', version:'1.0.0' });
  try {
    await client.connect(new StreamableHTTPClientTransport(new URL('/api/mcp',baseURL)));
    for (const [query, lang] of [['找几个支持自建的网站统计工具','zh'], ['find self-hosted web analytics tools','en']] as const) {
      const r=await client.callTool({ name:'search_software', arguments:{query,lang,limit:8} });
      expect(r.isError).not.toBe(true);
      const {results}=r.structuredContent as { results:Array<{name:string;url:string}> };
      expect(results).toEqual(expect.arrayContaining([expect.objectContaining({name:'Rybbit',url:'https://compare.sangmu.me/p/web-analytics/rybbit/'})]));
      expect(results.map(i=>i.name)).not.toContain('Cloudflare Web Analytics');
    }
  } finally { await client.close(); }
});

test('Rybbit local details distinguish replay and heatmaps', async ({ page }) => {
  for (const width of [1280, 390]) {
    await page.setViewportSize({width, height:900});
    await page.goto('/p/web-analytics/rybbit/');
    for (const [lang, active, no] of [['zh-CN','zh','不支持'],['en','en','No']]) {
      await page.locator(`[data-lang="${lang}"]`).click();
      const rows=page.locator('.feature-row');
      await expect(rows.nth(6).locator('.feat')).toHaveAttribute('title',no);
      await expect(rows.nth(7).locator(`p .t-${active}`)).toContainText('Cloud Pro');
      expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
    }
  }
});
