import {test,expect} from '@playwright/test';
const ids=['openapi-generator','kiota','orval','hey-api','openapi-typescript','oapi-codegen'];
test('OpenAPI SDK tools show generation, runtime and maintenance boundaries in both languages',async({page})=>{
 await page.route('**/api/votes?*',r=>r.fulfill({json:{votes:[]}}));
 for(const [width,scope] of [[1280,'#matrix'],[390,'#card-list']] as const)for(const lang of ['zh-CN','en']){
  await page.setViewportSize({width,height:900});await page.goto('/c/api-sdk-generators/');await page.locator('[data-lang="'+lang+'"]').click();
  await expect(page.locator('[data-api-sdk-generators-notes]')).toContainText(lang==='zh-CN'?'静态类型不等于运行时校验':'Static types are not runtime validation');
  for(const id of ids){const row=page.locator(scope+' [data-product-id="'+id+'"]');await expect(row).toBeVisible();await expect(row.locator('[data-product-logo="placeholder"]').first()).toBeVisible();}
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 }
 for(const [id,zh,en] of [['openapi-generator','3.1 仍标为 beta','3.1 remains beta'],['kiota','仍为预览','remain preview'],['orval','Node.js 22.19+','Node.js 22.19+'],['hey-api','正式使用价格未公布','final usage pricing unannounced'],['openapi-typescript','不再接收未来更新','no future updates'],['oapi-codegen','远程引用默认拒绝','remote HTTP(S) references refused by default']])for(const lang of ['zh-CN','en']){
  await page.goto('/p/api-sdk-generators/'+id+'/');await page.locator('[data-lang="'+lang+'"]').click();await expect(page.locator('main')).toContainText(lang==='zh-CN'?zh:en);await expect(page.locator('.detail-hero [data-product-logo="placeholder"]').first()).toBeVisible();
 }
});
