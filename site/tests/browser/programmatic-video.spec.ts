import {test,expect} from '@playwright/test';
test('Programmatic video catalog displays licensing and local render boundaries',async({page})=>{
 for(const width of [1280,390]){
  await page.setViewportSize({width,height:900});
  for(const lang of ['zh-CN','en']){
   await page.goto('/c/programmatic-video/');
   await page.locator('[data-lang="'+lang+'"]').click();
   await expect(page.locator('[data-programmatic-video-notes]')).toContainText(lang==='en'?'local rendering does not imply no telemetry':'本地渲染也不等于无遥测',{useInnerText:true});
   const list=page.locator(width===1280?'#matrix':'#card-list');
   for(const id of ['remotion','hyperframes','motion-canvas','manim-community','revideo'])await expect(list.locator('[data-product-id="'+id+'"]')).toBeVisible();
   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
   for(const [id,zh,en] of [['remotion','升级 5.0','upgrading to 5.0'],['hyperframes','每月 3 个','three AI clips/month'],['manim-community','透明 MP4 不支持','transparent MP4 unsupported'],['revideo','DISABLE_TELEMETRY=true','DISABLE_TELEMETRY=true']]){
    await page.goto('/p/programmatic-video/'+id+'/');
    await page.locator('[data-lang="'+lang+'"]').click();
    await expect(page.locator(lang==='en'?'.t-en':'.t-zh').filter({hasText:lang==='en'?en:zh}).first()).toBeVisible();
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
   }
  }
 }
 await page.goto('/categories/programmatic-video.svg');await expect(page.locator('svg')).toBeVisible();
});
