import {test,expect} from '@playwright/test';
const rows=[['pgmodeler','不再沿用 1.2.3','not the old 1.2.3 allocation'],['dbschema','不能打开或保存设计文件','cannot open/save design files'],['dbdiagram','免费新图默认私有','new free diagrams private by default'],['drawsql','匿名 MCP 不是本地画布','Anonymous MCP is not local canvas'],['chartdb','比较表0不一致','zero in table'],['sqldbm','不能当免费完全自建','not free full self-hosting']] as const;
test('database modeling matrix and cards retain six products and boundary notes',async({page})=>{
 await page.route('**/api/votes?*',r=>r.fulfill({json:{votes:[]}}));
 for(const [width,scope] of [[1280,'#matrix'],[390,'#card-list']] as const)for(const lang of ['zh-CN','en']){
  await page.setViewportSize({width,height:900});await page.goto('/c/database-modeling-tools/');await page.locator('[data-lang="'+lang+'"]').click();await expect(page.locator('html')).toHaveAttribute('lang',lang);await expect(page.locator('[data-database-modeling-notes] '+(lang==='zh-CN'?'.t-zh':'.t-en'))).toBeVisible();
  for(const [id] of rows){const row=page.locator(scope+' [data-product-id="'+id+'"]');await expect(row).toBeVisible();await expect(row.locator('[data-product-logo="'+(id==='pgmodeler'?'verified':'placeholder')+'"]').first()).toBeVisible();}
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 }
});
for(const [id,zh,en] of rows)test('database modeling product boundaries bilingual: '+id,async({page})=>{
 await page.route('**/api/votes?*',r=>r.fulfill({json:{votes:[]}}));await page.goto('/p/database-modeling-tools/'+id+'/');
 for(const lang of ['zh-CN','en']){await page.locator('[data-lang="'+lang+'"]').click();await expect(page.locator('html')).toHaveAttribute('lang',lang);await expect(page.locator('main '+(lang==='zh-CN'?'.t-zh':'.t-en')+':visible').filter({hasText:lang==='zh-CN'?zh:en}).first()).toBeVisible();}
});
