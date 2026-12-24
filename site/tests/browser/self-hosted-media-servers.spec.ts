import {test,expect} from '@playwright/test';
test('self-hosted media servers show bilingual licensing and paid-feature constraints',async({page},testInfo)=>{
 for(const width of [1280,390]){
  await page.setViewportSize({width,height:900});
  for(const lang of ['zh-CN','en']){
   await page.goto('/c/self-hosted-media-servers/');
   await page.locator('[data-lang="'+lang+'"]').click();
   const list=page.locator(width===1280?'#matrix':'#card-list');
   for(const id of ['jellyfin','plex-media-server','emby-server','universal-media-server'])await expect(list.locator('[data-product-id="'+id+'"]')).toBeVisible();
   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
   for(const [id,zh,en] of [
    ['jellyfin','不能简单写成 GPL-2.0-only','Not simply GPL-2.0-only'],
    ['plex-media-server','管理员有 Pass 时已授权观众不必另外买远程券','authorized viewers need no separate remote pass'],
    ['emby-server','不是 30 个并发连接','not 30 concurrent connections'],
    ['universal-media-server','不能把所有最新安装包都描述为即时免费','Not every latest installer is immediately free']
   ]){
    await page.goto('/p/self-hosted-media-servers/'+id+'/');
    await page.locator('[data-lang="'+lang+'"]').click();
    await expect(page.locator(lang==='en'?'.t-en':'.t-zh').filter({hasText:lang==='en'?en:zh}).first()).toBeVisible();
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
   }
  }
 }
 await page.goto('/categories/self-hosted-media-servers.svg');await expect(page.locator('svg')).toBeVisible();
 await testInfo.attach('self-hosted-media-servers-cover',{body:await page.screenshot(),contentType:'image/png'});
});
