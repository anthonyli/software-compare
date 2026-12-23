import {test,expect} from '@playwright/test';
test.use({extraHTTPHeaders:{'CF-Connecting-IP':'192.0.2.183'}});
test('Google Antigravity and legacy Gemini CLI expose separate eligibility and model boundaries',async({page})=>{
 for(const width of [1280,390]){
  await page.setViewportSize({width,height:900});
  await page.goto('/c/ai-coding/');
  for(const id of ['google-antigravity','gemini-cli'])await expect(page.locator(width===1280?'#matrix':'#card-list').locator('[data-product-id="'+id+'"]')).toBeVisible();
  for(const id of ['google-antigravity','gemini-cli']){
   await page.goto('/p/ai-coding/'+id+'/');
   for(const lang of ['zh-CN','en']){
    await page.locator('[data-lang="'+lang+'"]').click();
    const active=lang==='en'?'en':'zh';
    const features=page.locator('.feature-row');await expect(features).toHaveCount(5);
    if(id==='google-antigravity'){
     await expect(features.nth(2).locator('p .t-'+active)).toContainText(lang==='en'?'official Python SDK':'官方 Python SDK');
     await expect(page.locator('p .t-'+active).filter({hasText:lang==='en'?'but not mainland China':'不含中国大陆'})).toBeVisible();
    }else{
     await expect(page.locator('p .t-'+active).filter({hasText:lang==='en'?'Old personal free request quotas no longer apply':'旧版个人免费请求配额已失效'})).toBeVisible();
     await expect(page.locator('p .t-'+active).filter({hasText:lang==='en'?'New legacy enterprise subscriptions stopped on 2026-10-09':'2026-10-09 起旧版企业套餐不再接受新购'})).toBeVisible();
    }
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
   }
  }
 }
});
