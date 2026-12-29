import {test,expect} from '@playwright/test';
test('mobile demo recording covers capture, plan and device boundaries in both languages',async({page})=>{
 const slug='mobile-app-demo-recording';
 for(const width of [1280,390]){
  await page.setViewportSize({width,height:900});
  for(const lang of ['zh-CN','en']){
   await page.goto('/c/'+slug+'/');await page.locator('[data-lang="'+lang+'"]').click();
   await expect(page.locator('[data-mobile-app-demo-notes]')).toContainText(lang==='en'?'Live device capture differs':'真机录屏不同于',{useInnerText:true});
   const list=page.locator(width===1280?'#matrix':'#card-list');
   for(const id of ['frameos-demo','bezel-phone-mirror','device-demo','rotato','imazing'])await expect(list.locator('[data-product-id="'+id+'"]')).toBeVisible();
   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
   for(const [id,zh,en] of [['frameos-demo','无免费试用','No free trial'],['bezel-phone-mirror','基础使用统计','aggregate usage analytics'],['device-demo','试用 7 天无需账号','Seven-day trial needs no account'],['rotato','导入 Android 画面','Imported Android footage'],['imazing','录屏功能仅 macOS','Screen recording is macOS-only']]){
    await page.goto('/p/'+slug+'/'+id+'/');await page.locator('[data-lang="'+lang+'"]').click();
    await expect(page.locator(lang==='en'?'.t-en':'.t-zh').filter({hasText:lang==='en'?en:zh}).first()).toBeVisible();
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
   }
  }
 }
 await page.goto('/categories/'+slug+'.svg');await expect(page.locator('svg')).toBeVisible();
});
