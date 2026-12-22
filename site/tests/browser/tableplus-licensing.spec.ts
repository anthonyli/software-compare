import {test,expect} from '@playwright/test';
test('TablePlus shows indefinite free use and desktop license costs bilingually',async({page})=>{
 await page.setExtraHTTPHeaders({'CF-Connecting-IP':'198.51.100.172'});
 for(const width of [1280,390]){
  await page.setViewportSize({width,height:900});
  await page.goto('/p/database-clients/tableplus/');
  for (const lang of ['zh-CN','en']) {
   await page.locator(`[data-lang="${lang}"]`).click();
   const english=lang==='en';
   await expect(page.locator('body')).toContainText(english?'The free version has no time limit':'免费版可长期使用',{useInnerText:true});
   await expect(page.locator('body')).toContainText(english?'free Windows version has no advanced filters':'免费 Windows 版没有高级筛选',{useInnerText:true});
   await expect(page.locator('.price-panel')).toContainText('99');
   await expect(page.locator('.price-panel')).toContainText('129');
   await expect(page.locator('.price-panel')).toContainText('237');
  }
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 }
});
