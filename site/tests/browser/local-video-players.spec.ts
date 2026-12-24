import {test,expect} from '@playwright/test';
test('local video player catalog shows bilingual playback boundaries',async({page},testInfo)=>{
 for(const width of [1280,390]){
  await page.setViewportSize({width,height:900});
  for(const lang of ['zh-CN','en']){
   await page.goto('/c/local-video-players/');
   await page.locator('[data-lang="'+lang+'"]').click();
   const list=page.locator(width===1280?'#matrix':'#card-list');
   for(const id of ['vlc','mpv','iina','mpc-be','mpc-hc','infuse'])await expect(list.locator('[data-product-id="'+id+'"]')).toBeVisible();
   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
   for(const [id,zh,en] of [
    ['vlc','非 GitHub Release 发布日期','not a GitHub Release date'],
    ['mpv','非默认硬解','not enabled by default'],
    ['iina','Intel 与 Apple Silicon','both Intel and Apple Silicon'],
    ['mpc-be','不是所有杜比视界格式均支持','not every Dolby Vision format'],
    ['mpc-hc','不是无人维护的原版','not the unmaintained original'],
    ['infuse','不表示支持完整 TrueHD Atmos 或 DTS:X 直通','not full TrueHD Atmos']
   ]){
    await page.goto('/p/local-video-players/'+id+'/');
    await page.locator('[data-lang="'+lang+'"]').click();
    await expect(page.locator(lang==='en'?'.t-en':'.t-zh').filter({hasText:lang==='en'?en:zh}).first()).toBeVisible();
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
   }
  }
 }
 await page.goto('/categories/local-video-players.svg');await expect(page.locator('svg')).toBeVisible();
 await testInfo.attach('local-video-players-cover',{body:await page.screenshot(),contentType:'image/png'});
});
