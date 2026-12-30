import {test,expect} from '@playwright/test';
test('web translation extension comparison shows source, free caps and related categories',async({page})=>{
 for(const width of [1280,390]){
  await page.setViewportSize({width,height:900});
  await page.goto('/c/web-translation-extensions/');
  const list=page.locator(width===1280?'#matrix':'#card-list');
  for(const lang of ['zh-CN','en']){
   await page.locator('[data-lang="'+lang+'"]').click();
   for(const id of ['trancy','immersive-translate','read-frog','kiss-translator','deepl-browser-extension','twp'])await expect(list.locator('[data-product-id="'+id+'"]')).toBeVisible();
   await expect(page.locator('[data-web-translation-extensions-notes] a[href="/c/quick-translation-ocr/"]')).toBeVisible();
   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  }
 }
 for(const [id,zh,en] of [['trancy','价格页面显示 0 占位','zero placeholders'],['immersive-translate','当前产品闭源','Current extension is closed source'],['read-frog','免费一份','one free PDF'],['kiss-translator','Lite 去掉端侧运行时','Lite omits on-device runtime'],['deepl-browser-extension','300,000 字符/月','300,000 characters/month'],['twp','本地语言检测不代表本地生成译文','local language detection is not offline generation']]){
  await page.goto('/p/web-translation-extensions/'+id+'/');
  for(const lang of ['zh-CN','en']){
   await page.locator('[data-lang="'+lang+'"]').click();
   await expect(page.locator(lang==='en'?'.t-en':'.t-zh').filter({hasText:lang==='en'?en:zh}).first()).toBeVisible();
   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  }
 }
});
