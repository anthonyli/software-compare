import {test,expect} from '@playwright/test';
test('Postico shows evaluation and version boundaries in both languages',async({page})=>{
 await page.setExtraHTTPHeaders({'CF-Connecting-IP':'198.51.100.176'});
 for(const [width,lang] of [[1280,'zh-CN'],[390,'en']] as const){
  await page.setViewportSize({width,height:900});
  await page.goto('/p/database-clients/postico-2/');
  await page.locator(`[data-lang="${lang}"]`).click();
  await expect(page.locator('.price-panel')).toContainText(lang==='en'?'for evaluation only':'只供评估',{useInnerText:true});
  await expect(page.locator('.price-panel')).toContainText('macOS 14',{useInnerText:true});
  await expect(page.locator('.feature-list')).toContainText(lang==='en'?'does not replace a server-side read-only role':'不替代数据库端只读角色',{useInnerText:true});
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 }
});
