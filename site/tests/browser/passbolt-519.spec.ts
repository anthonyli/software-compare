import {test,expect} from '@playwright/test';
test.use({extraHTTPHeaders:{'CF-Connecting-IP':'192.0.2.222'}});
test('Passbolt 5.19 scoped support and prices render in both languages and widths',async({page})=>{
 for(const width of [1280,390]){
  await page.setViewportSize({width,height:900});
  await page.goto('/p/password-managers/passbolt/');
  for(const lang of ['en','zh-CN']){
   await page.locator(`[data-lang="${lang}"]`).click();
   const feature=page.locator('.feature-row');
   await expect(feature.nth(1).locator('.feat')).toHaveAttribute('title',lang==='en'?'Yes':'支持');
   await expect(feature.nth(6)).toContainText(lang==='en'?'website passkeys in beta':'网站 Passkey Beta');
   await expect(feature.nth(6).locator('.feat')).toHaveAttribute('title',lang==='en'?'Partial':'部分支持');
   await expect(feature.nth(7)).toContainText(lang==='en'?'does not revoke website sessions':'不会撤销网站会话');
   await expect(page.locator('.price-panel')).toContainText(lang==='en'?'US$588/year':'US$588/年');
   await expect(page.locator('.price-panel')).toContainText(lang==='en'?'December 22, 2026':'2026-12-22');
   await expect(page.locator('.price-panel')).toContainText('Android 3.5.0');
   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  }
 }
});
