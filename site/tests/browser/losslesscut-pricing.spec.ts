import {test,expect} from '@playwright/test';
test('LosslessCut retains the free download and separate storefront prices in the category and product page',async({page})=>{
 for(const width of [1280,390]){
  await page.setViewportSize({width,height:900});
  await page.goto('/c/video-editors/');
  for(const lang of ['zh-CN','en']){
   await page.locator('[data-lang="'+lang+'"]').click();
   const t=page.locator('[data-product-id="losslesscut"]:visible').filter({has:page.locator('a.product-name, a.card-title')});
   await expect(t).toContainText(lang==='en'?'Free open-source edition / one-time store purchase':'开源免费版 / 商店买断');
  }
  await page.goto('/p/video-editors/losslesscut/');
  for(const lang of ['zh-CN','en']){
   await page.locator('[data-lang="'+lang+'"]').click();
   const visible=page.locator(lang==='en'?'.t-en':'.t-zh');
   await expect(visible.filter({hasText:lang==='en'?'Official GitHub builds are free':'GitHub 官方发布版免费'}).first()).toBeVisible();
   await expect(visible.filter({hasText:lang==='en'?'Mac App Store (mainland China)':'Mac App Store（中国大陆）'}).first()).toBeVisible();
   await expect(visible.filter({hasText:lang==='en'?'not guaranteed frame-accurate':'不保证逐帧精确'}).first()).toBeVisible();
   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  }
 }
});
