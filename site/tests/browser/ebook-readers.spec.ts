import {test,expect} from '@playwright/test';
test('ebook reader comparison retains bilingual sync, format, DRM and native platform boundaries',async({page},testInfo)=>{
 for(const width of [1280,390]){
  await page.setViewportSize({width,height:900});
  for(const lang of ['zh-CN','en']){
   await page.goto('/c/ebook-readers/');
   await page.locator('[data-lang="'+lang+'"]').click();
   const list=page.locator(width===1280?'#matrix':'#card-list');
   for(const id of ['calibre','koreader','readest','foliate','thorium-reader','sumatra-pdf'])await expect(list.locator('[data-product-id="'+id+'"]')).toBeVisible();
   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
   for(const [id,zh,en] of [
    ['calibre','不是 calibre 原生移动客户端','not native calibre mobile clients'],
    ['koreader','不等于内置完整双向批注','not built-in full two-way annotation'],
    ['readest','扩容不等于解锁自选云','storage pack does not unlock own-cloud features'],
    ['foliate','不是内置自动多端云同步','not built-in automatic cross-device cloud sync'],
    ['thorium-reader','额外生产级解密组件不在开源仓库','additional production-grade component is not in open repository'],
    ['sumatra-pdf','官方已提供 Mac 26.12.19','Official native Mac 26.12.19']
   ]){
    await page.goto('/p/ebook-readers/'+id+'/');
    await page.locator('[data-lang="'+lang+'"]').click();
    await expect(page.locator(lang==='en'?'.t-en':'.t-zh').filter({hasText:lang==='en'?en:zh}).first()).toBeVisible();
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
   }
   await page.goto('/p/pdf-tools/sumatra-pdf/');
   await page.locator('[data-lang="'+lang+'"]').click();
   await expect(page.locator(lang==='en'?'.t-en':'.t-zh').filter({hasText:lang==='en'?'Official native Mac 26.12.19':'官方已提供 Mac 26.12.19'}).first()).toBeVisible();
  }
 }
 await page.goto('/categories/ebook-readers.svg');await expect(page.locator('svg')).toBeVisible();
 await testInfo.attach('ebook-readers-cover',{body:await page.screenshot(),contentType:'image/png'});
});
