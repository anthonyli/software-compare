import {test,expect} from '@playwright/test';
test('local music players show bilingual platform, license and purchase boundaries',async({page},testInfo)=>{
 for(const width of [1280,390]){
  await page.setViewportSize({width,height:900});
  for(const lang of ['zh-CN','en']){
   await page.goto('/c/local-music-players/');
   await page.locator('[data-lang="'+lang+'"]').click();
   const list=page.locator(width===1280?'#matrix':'#card-list');
   for(const id of ['foobar2000','musicbee','aimp','strawberry-music-player','audacious','doppler-music'])await expect(list.locator('[data-product-id="'+id+'"]')).toBeVisible();
   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
   for(const [id,zh,en] of [
    ['foobar2000','Linux 通过 Wine','Linux via Wine'],
    ['musicbee','不等于有 Android 原生 MusicBee','not a native MusicBee Android app'],
    ['aimp','不是当前稳定版','not current stable'],
    ['strawberry-music-player','不能把所有官方预编译安装包描述成免费','not every official prebuilt installer is free'],
    ['audacious','CD 播放不等于抓轨','CD playback is not ripping'],
    ['doppler-music','Mac 与 iPhone 许可分开','Mac and iPhone licenses separate']
   ]){
    await page.goto('/p/local-music-players/'+id+'/');
    await page.locator('[data-lang="'+lang+'"]').click();
    await expect(page.locator(lang==='en'?'.t-en':'.t-zh').filter({hasText:lang==='en'?en:zh}).first()).toBeVisible();
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
   }
  }
 }
 await page.goto('/categories/local-music-players.svg');await expect(page.locator('svg')).toBeVisible();
 await testInfo.attach('local-music-players-cover',{body:await page.screenshot(),contentType:'image/png'});
});
