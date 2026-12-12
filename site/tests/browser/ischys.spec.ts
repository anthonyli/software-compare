import {test,expect} from '@playwright/test';
test('Ischys shows local backup and dependent watch scope in both languages',async({page})=>{
 await page.setExtraHTTPHeaders({'CF-Connecting-IP':'198.51.100.177'});
 for(const [width,lang] of [[1280,'zh-CN'],[390,'en']] as const){
  await page.setViewportSize({width,height:900});
  await page.goto('/p/fitness-training/ischys/');
  await page.locator(`[data-lang="${lang}"]`).click();
  await expect(page.locator('.price-panel')).toContainText(lang==='en'?'does not include routines, body measurements, or settings':'不包含训练计划、身体测量或设置',{useInnerText:true});
  await expect(page.locator('.feature-list')).toContainText(lang==='en'?'emulator paired with a real phone':'模拟器配真实手机',{useInnerText:true});
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 }
});
