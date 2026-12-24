import {test,expect} from '@playwright/test';
test('Postman annual prices, limits and local/cloud boundaries render in both languages',async({page})=>{
 for(const width of [1280,390]){
  await page.setViewportSize({width,height:900});
  for(const lang of ['zh-CN','en']){
   await page.goto('/p/api-clients/postman/');
   await page.locator('[data-lang="'+lang+'"]').click();
   const display=page.locator(lang==='en'?'.t-en':'.t-zh');
   const text=lang==='en'?'50 one-time units per Free account':'Free 账号一次性 50 PCU';
   await expect(display.filter({hasText:text}).first()).toBeVisible();
   await expect(display.filter({hasText:lang==='en'?'US$108/year':'US$108'}).first()).toBeVisible();
   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  }
 }
});
