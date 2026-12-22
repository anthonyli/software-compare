import { test, expect } from '@playwright/test';
import { Client, StreamableHTTPClientTransport } from '@modelcontextprotocol/client';

test('verified site analytics query includes Swetrix without returning pure hosted tools', async ({ baseURL }) => {
 const client=new Client({ name:'compare-swetrix-test', version:'1.0.0' });
 try {
  await client.connect(new StreamableHTTPClientTransport(new URL('/api/mcp',baseURL)));
  const r=await client.callTool({ name:'search_software', arguments:{query:'找几个支持自建的网站统计工具',lang:'zh',limit:8} });
  expect(r.isError).not.toBe(true);
  const {results}=r.structuredContent as { results:Array<{name:string;url:string}> };
  expect(results).toEqual(expect.arrayContaining([expect.objectContaining({name:'Swetrix',url:'https://compare.sangmu.me/p/web-analytics/swetrix/'})]));
  expect(results.map(x=>x.name)).not.toContain('Cloudflare Web Analytics');
 } finally { await client.close(); }
});

for (const width of [1280,390]) {
 test(`Swetrix performance limits and replay scope at ${width}px`,async ({page}) => {
  await page.setViewportSize({width,height:900});
  await page.goto('/c/web-analytics/');
  const list=page.locator(width===1280?'#matrix':'#card-list');
  await list.locator('a[href="/p/web-analytics/swetrix/"]:visible').first().click();
  for(const [lang,v] of [['zh-CN','未核实完整 Core Web Vitals'],['en','Full Core Web Vitals coverage was not verified']]) {
   await page.locator(`[data-lang="${lang}"]`).click();
   await expect(page.locator('.feature-row').nth(4).locator(`p .t-${lang==='en'?'en':'zh'}`)).toContainText(v);
   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  }
 });
}
