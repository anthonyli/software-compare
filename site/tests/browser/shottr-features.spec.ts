import {test,expect} from '@playwright/test';
test.use({extraHTTPHeaders:{'CF-Connecting-IP':'192.0.2.220'}});
test('Shottr capture, pins, delayed screenshots and color picking is supported in both languages and widths',async({page})=>{
 for(const width of [1280,390]){
  await page.setViewportSize({width,height:900});await page.goto('/p/screenshot-tools/shottr/');
  for(const lang of ['en','zh-CN']){
   await page.locator(`[data-lang="${lang}"]`).click();
   for(const index of [1,3,6,7]){
    const row=page.locator('.feature-row').nth(index);await expect(row.locator('.feat')).toHaveAttribute('data-zh','支持');
    await expect(row.locator('.feat')).toHaveAttribute('title',lang==='en'?'Yes':'支持');
   }
   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  }
 }
});

test('Shottr documents compatibility and public cloud links in both languages',async({page})=>{
 for(const width of [1280,390]){
  await page.setViewportSize({width,height:900});
  await page.goto('/p/screenshot-tools/shottr/');
  for(const lang of ['zh-CN','en']){
   await page.locator(`[data-lang="${lang}"]`).click();
   const english=lang==='en';
   await expect(page.locator('body')).toContainText('macOS Monterey 12',{useInnerText:true});
   const cloud=page.locator('.feature-row').nth(8);
   await expect(cloud).toContainText(english?'public links that anyone with the URL can view':'公开链接，知道链接的人都能查看',{useInnerText:true});
   await expect(cloud).toContainText(english?'without passing through Shottr servers':'不经过 Shottr 服务器',{useInnerText:true});
  }
 }
});
