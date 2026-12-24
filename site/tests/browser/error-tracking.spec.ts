import {test,expect} from '@playwright/test';
test('error tracking preserves bilingual license and cost boundaries',async({page},testInfo)=>{
 for(const width of [1280,390]){
  await page.setViewportSize({width,height:900});
  for(const lang of ['zh-CN','en']){
   await page.goto('/c/error-tracking/');
   await page.locator('[data-lang="'+lang+'"]').click();
   const list=page.locator(width===1280?'#matrix':'#card-list');
   for(const id of ['sentry','glitchtip','bugsnag','rollbar','bugsink'])await expect(list.locator('[data-product-id="'+id+'"]')).toBeVisible();
   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
   for(const [id,zh,en] of [
    ['sentry','不含 Seer 等闭源 AI','exclude closed-source Seer and AI'],
    ['glitchtip','没有技术付费墙','there is no technical paywall'],
    ['bugsnag','一份计 5 events','counts as five events'],
    ['rollbar','不是归组数','not grouped issues'],
    ['bugsink','数量不是天数','count, not days']
   ]){
    await page.goto('/p/error-tracking/'+id+'/');
    await page.locator('[data-lang="'+lang+'"]').click();
    await expect(page.locator(lang==='en'?'.t-en':'.t-zh').filter({hasText:lang==='en'?en:zh}).first()).toBeVisible();
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
   }
  }
 }
 await page.goto('/categories/error-tracking.svg');await expect(page.locator('svg')).toBeVisible();
 await testInfo.attach('error-tracking-cover',{body:await page.screenshot(),contentType:'image/png'});
});
