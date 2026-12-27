import {test,expect} from '@playwright/test';
const ids=['tablecruncher','modern-csv','tad','visidata','openrefine'];
test('CSV tools show editing, export and privacy boundaries in both display modes',async({page})=>{
 await page.route('**/api/votes?*',r=>r.fulfill({json:{votes:[]}}));
 for(const [width,scope] of [[1280,'#matrix'],[390,'#card-list']] as const)for(const lang of ['zh-CN','en']){
  await page.setViewportSize({width,height:900});await page.goto('/c/csv-table-tools/');await page.locator('[data-lang="'+lang+'"]').click();
  await expect(page.locator('[data-csv-table-tools-notes]')).toContainText(lang==='zh-CN'?'CSV/TSV 是文本表数据':'CSV/TSV are tabular text');
  for(const id of ids){const row=page.locator(scope+' [data-product-id="'+id+'"]');await expect(row).toBeVisible();await expect(row.locator(`[data-product-logo="${['tablecruncher','visidata','openrefine'].includes(id)?'verified':'placeholder'}"]`).first()).toBeVisible();}
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 }
 for(const [id,zh,en] of [['tablecruncher','v1.8.1 只修复 Windows','v1.8.1 fixes Windows only'],['modern-csv','69 美元一次性','US$69 one-time'],['tad','不改写源数据','not edits to source records'],['visidata','默认关闭 allow_code','allow_code off by default'],['openrefine','导出整个项目不同','differs from exporting the project']])for(const lang of ['zh-CN','en']){
  await page.goto('/p/csv-table-tools/'+id+'/');await page.locator('[data-lang="'+lang+'"]').click();await expect(page.locator('main')).toContainText(lang==='zh-CN'?zh:en);await expect(page.locator(`.detail-hero [data-product-logo="${['tablecruncher','visidata','openrefine'].includes(id)?'verified':'placeholder'}"]`).first()).toBeVisible();
 }
});
