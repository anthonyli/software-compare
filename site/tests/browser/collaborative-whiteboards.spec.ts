import {test,expect} from '@playwright/test';
test('whiteboard category preserves bilingual pricing and current clients',async({page},testInfo)=>{
 for(const width of [1280,390]){
  await page.setViewportSize({width,height:900});
  for(const lang of ['zh-CN','en']){
   await page.goto('/c/collaborative-whiteboards/');
   await page.locator('[data-lang="'+lang+'"]').click();
   const list=page.locator(width===1280?'#matrix':'#card-list');
   for(const id of ['excalidraw','miro','figjam','microsoft-whiteboard','apple-freeform'])await expect(list.locator('[data-product-id="'+id+'"]')).toBeVisible();
   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
   for(const [id,zh,en] of [
    ['excalidraw','浏览器保存 1 个无限画布','one infinite canvas saved in the browser'],
    ['miro','仅最近 3 块保持可编辑','only the 3 newest editable'],
    ['figjam','不直接导出 SVG','no direct SVG'],
    ['microsoft-whiteboard','2026 年 10 月 16 日独立 Windows、iOS、Android 应用退役','Standalone Windows, iOS and Android apps retired October 16, 2026'],
    ['apple-freeform','而非基础编辑收费','not a paywall for basic editing']
   ]){
    await page.goto('/p/collaborative-whiteboards/'+id+'/');
    await page.locator('[data-lang="'+lang+'"]').click();
    await expect(page.locator(lang==='en'?'.t-en':'.t-zh').filter({hasText:lang==='en'?en:zh}).first()).toBeVisible();
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
   }
  }
 }
 await page.goto('/categories/collaborative-whiteboards.svg');await expect(page.locator('svg')).toBeVisible();
 await testInfo.attach('collaborative-whiteboards-cover',{body:await page.screenshot(),contentType:'image/png'});
});
