import {test,expect} from '@playwright/test';
test('self-hosted book libraries preserve bilingual access and sync boundaries',async({page},testInfo)=>{
 for(const width of [1280,390]){
  await page.setViewportSize({width,height:900});
  for(const lang of ['zh-CN','en']){
   await page.goto('/c/self-hosted-book-libraries/');
   await page.locator('[data-lang="'+lang+'"]').click();
   const list=page.locator(width===1280?'#matrix':'#card-list');
   for(const id of ['kavita','komga','calibre-web','calibre-web-automated','audiobookshelf','grimmory'])await expect(list.locator('[data-product-id="'+id+'"]')).toBeVisible();
   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
   for(const [id,zh,en] of [
    ['kavita','中国用户曾报告 Kavita+ 连接问题','connection issues for some China users'],
    ['komga','Kobo Sync 仅传 EPUB','Kobo Sync transfers EPUB only'],
    ['calibre-web','需要有效 Calibre metadata.db','Requires a valid Calibre metadata.db'],
    ['calibre-web-automated','投递目录会移除已处理文件；切勿把唯一原件目录映射为投递目录','The watched import folder removes processed files; do not map the only copy of your originals as the import folder'],
    ['audiobookshelf','PWA 不支持离线','PWA does not support offline use'],
    ['grimmory','Komga 兼容接口与标准 OPDS 区分','Komga-compatible API is distinct from standard OPDS']
   ]){
    await page.goto('/p/self-hosted-book-libraries/'+id+'/');
    await page.locator('[data-lang="'+lang+'"]').click();
    await expect(page.locator(lang==='en'?'.t-en':'.t-zh').filter({hasText:lang==='en'?en:zh}).first()).toBeVisible();
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
   }
  }
 }
 await page.goto('/categories/self-hosted-book-libraries.svg');await expect(page.locator('svg')).toBeVisible();
 await testInfo.attach('self-hosted-book-libraries-cover',{body:await page.screenshot(),contentType:'image/png'});
});
