import {test,expect} from '@playwright/test';
test('Ardour official demo and paid installer distinctions display on desktop and mobile',async({page})=>{
 for(const width of [1280,390]){
  await page.setViewportSize({width,height:900});
  await page.goto('/p/audio-editors/ardour/');
  for(const lang of ['zh-CN','en']){
   await page.locator('[data-lang="'+lang+'"]').click();
   const visible=page.locator(lang==='en'?'.t-en':'.t-zh');
   await expect(visible.filter({hasText: lang==='en'?'it is not a free full installer':'不是完整免费安装包'}).first()).toBeVisible();
   await expect(visible.filter({hasText: lang==='en'?'installed full version keeps working':'已装完整版本仍可正常运行'}).first()).toBeVisible();
   await expect(visible.filter({hasText:lang==='en'?'US$120 over 12 months':'按 12 个月合计 US$120'}).first()).toBeVisible();
   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  }
 }
});
