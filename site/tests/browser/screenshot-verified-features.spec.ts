import {test,expect} from '@playwright/test';
test.use({extraHTTPHeaders:{'CF-Connecting-IP':'192.0.2.195'}});
test('verified screenshot capabilities render in both languages and widths',async({page})=>{
 for(const [id,index] of [['flameshot',6],['sharex',9]] as const)for(const width of [1280,390]){
  await page.setViewportSize({width,height:900});await page.goto(`/p/screenshot-tools/${id}/`);
  for(const lang of ['en','zh-CN']){
   await page.locator(`[data-lang="${lang}"]`).click();
   const row=page.locator('.feature-row').nth(index);
   await expect(row.locator('.feat')).toBeVisible();await expect(row.locator('.feat-empty')).toHaveCount(0);
   await expect(row.locator('.feat')).toHaveAttribute('data-zh','支持');
   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  }
 }
});

test('screenshot prices and privacy limits render in both languages across desktop and mobile',async({page})=>{
 for(const width of [1280,390]){
  await page.setViewportSize({width,height:900});
  for(const [path,zh,en] of [
   ['screenshot-tools/picpick','Google Cloud Vision 会上传选区','Google Cloud Vision uploads the selected region'],
   ['screenshot-tools/cleanshot-x','Pro 100 GB 及 3000 次上传','Pro 100 GB and 3,000 uploads'],
   ['screen-recorders/cleanshot-x','Pro 100 GB 及 3000 次上传','Pro 100 GB and 3,000 uploads'],
  ]){
   await page.goto('/p/'+path+'/');
   for(const lang of ['zh-CN','en']){
    await page.locator(`[data-lang="${lang}"]`).click();
    await expect(page.locator(`.t-${lang==='en'?'en':'zh'}`).filter({hasText:lang==='en'?en:zh}).first()).toBeVisible();
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
   }
  }
 }
});

test('Snow Shot local features and optional paid cloud credits match across both listings',async({page})=>{
 for(const path of ['screenshot-tools/snow-shot','screen-recorders/snow-shot']){
  await page.setViewportSize({width:390,height:900});
  await page.goto('/p/'+path+'/');
  for(const lang of ['zh-CN','en']){
   await page.locator(`[data-lang="${lang}"]`).click();
   const text=lang==='en'?'five free requests per IP each month':'每 IP 每月免费 5 次';
   await expect(page.locator(`.t-${lang==='en'?'en':'zh'}`).filter({hasText:text}).first()).toBeVisible();
   if(path==='screenshot-tools/snow-shot' && lang==='en'){
    for(const note of ['The official demo shows region capture.','The official site includes details about window capture.','The official site explicitly lists scrolling screenshots.','The official English page describes delayed capture.','Official annotation tools include arrows, boxes and highlighting.','The official site lists pin references and pin to screen.'])
     await expect(page.locator('.t-en').filter({hasText:note}).first()).toBeVisible();
   }
   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  }
 }
});
