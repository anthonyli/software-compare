import {test,expect} from '@playwright/test';
const rows=[
 ['bookstack','源码已迁移至 Codeberg','Source moved to Codeberg'],
 ['wiki-js','3.x 为重写版本','3.x is a rewrite'],
 ['dokuwiki','原生 DokuWiki 语法并非 Markdown','native DokuWiki syntax is not Markdown'],
 ['mediawiki','不适合直接作为严格逐页隔离的私有知识库','not strict private per-page isolation by default'],
 ['outline-wiki','2030-12-22','2030-12-22'],
 ['xwiki','默认 Wiki 文档另用 CC BY','default wiki documents separately under CC BY']
] as const;
test('wiki category desktop matrix and mobile cards show verified mark and placeholders in both languages',async({page})=>{
 await page.route('**/api/votes?*',r=>r.fulfill({json:{votes:[]}}));
 for(const [width,scope] of [[1280,'#matrix'],[390,'#card-list']] as const)for(const lang of ['zh-CN','en']){
  await page.setViewportSize({width,height:900});await page.goto('/c/self-hosted-wikis/');await page.locator('[data-lang="'+lang+'"]').click();await expect(page.locator('html')).toHaveAttribute('lang',lang);
  await expect(page.locator('[data-self-hosted-wiki-notes] '+(lang==='zh-CN'?'.t-zh':'.t-en'))).toBeVisible();
  for(const [id] of rows){const row=page.locator(scope+' [data-product-id="'+id+'"]');await expect(row).toBeVisible();await expect(row.locator(['bookstack','dokuwiki','xwiki'].includes(id)?'img[src*="/product-logos/'+id+'.webp"]':'[data-product-logo="placeholder"]').first()).toBeVisible();}
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 }
});
for(const [id,zh,en] of rows)test('wiki pricing and license boundaries bilingual: '+id,async({page})=>{
 await page.route('**/api/votes?*',r=>r.fulfill({json:{votes:[]}}));await page.goto('/p/self-hosted-wikis/'+id+'/');
 for(const lang of ['zh-CN','en']){await page.locator('[data-lang="'+lang+'"]').click();await expect(page.locator('html')).toHaveAttribute('lang',lang);await expect(page.locator('main '+(lang==='zh-CN'?'.t-zh':'.t-en')+':visible').filter({hasText:lang==='zh-CN'?zh:en}).first()).toBeVisible();}
});
