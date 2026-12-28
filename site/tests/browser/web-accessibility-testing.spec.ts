import {test,expect} from '@playwright/test';
test('Web accessibility catalog renders manual-check and hosted API boundaries',async({page})=>{
 for(const width of [1280,390]){
  await page.setViewportSize({width,height:900});
  for(const lang of ['zh-CN','en']){
   await page.goto('/c/web-accessibility-testing/');
   await page.locator('[data-lang="'+lang+'"]').click();
   await expect(page.locator('[data-web-accessibility-testing-notes]')).toContainText(lang==='en'?'perfect score does not establish WCAG conformance':'满分不代表符合 WCAG',{useInnerText:true});
   const list=page.locator(width===1280?'#matrix':'#card-list');
   for(const id of ['axe-core','pa11y','accessibility-insights-web','google-lighthouse','ibm-equal-access','wave-webaim'])await expect(list.locator('[data-product-id="'+id+'"]')).toBeVisible();
   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
   for(const [id,zh,en] of [['google-lighthouse','100 分不是认证','100 is not certification'],['wave-webaim','周期性补充','Recurring free replenishment'],['ibm-equal-access','不能假定离线','Do not assume offline execution']]){
    await page.goto('/p/web-accessibility-testing/'+id+'/');await page.locator('[data-lang="'+lang+'"]').click();
    await expect(page.locator(lang==='en'?'.t-en':'.t-zh').filter({hasText:lang==='en'?en:zh}).first()).toBeVisible();
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
   }
  }
 }
 await page.goto('/categories/web-accessibility-testing.svg');await expect(page.locator('svg')).toBeVisible();
});
