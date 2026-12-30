import {test,expect} from '@playwright/test';
test('human verification compares production free tiers, quotas and deployment in both languages',async({page})=>{
 for(const width of [1280,390]){
  await page.setViewportSize({width,height:900});await page.goto('/c/human-verification-captcha/');
  const list=page.locator(width===1280?'#matrix':'#card-list');
  for(const lang of ['zh-CN','en']){
   await page.locator('[data-lang="'+lang+'"]').click();
   for(const id of ['cloudflare-turnstile','google-recaptcha','hcaptcha','friendly-captcha','altcha','tencent-cloud-captcha','alibaba-cloud-captcha'])await expect(list.locator('[data-product-id="'+id+'"]')).toBeVisible();
   await expect(page.locator('[data-human-verification-captcha-notes] a[href="/c/identity-platforms/"]')).toBeVisible();
   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  }
 }
 for(const [id,zh,en] of [
  ['cloudflare-turnstile','内地专用服务仅企业版','Dedicated mainland service is Enterprise-only'],
  ['google-recaptcha','每自然月每组织共 10,000','10,000 assessments per organization per calendar month'],
  ['hcaptcha','1,188','1,188'],
  ['friendly-captcha','免费仅非商业','Free use is noncommercial only'],
  ['altcha','MIT 不覆盖 Sentinel/Cloud','MIT does not cover Sentinel or Cloud'],
  ['tencent-cloud-captcha','仅测试用','test-only pack'],
  ['alibaba-cloud-captcha','不是免费验证','not verification fees']
 ]){
  await page.goto('/p/human-verification-captcha/'+id+'/');
  for(const lang of ['zh-CN','en']){
   await page.locator('[data-lang="'+lang+'"]').click();
   await expect(page.locator(lang==='en'?'.t-en':'.t-zh').filter({hasText:lang==='en'?en:zh}).first()).toBeVisible();
   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  }
 }
});
