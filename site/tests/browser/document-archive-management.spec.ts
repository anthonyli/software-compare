import {test,expect} from '@playwright/test';
test('document archive category preserves bilingual processing and permission boundaries',async({page},testInfo)=>{
 for(const width of [1280,390]){
  await page.setViewportSize({width,height:900});
  for(const lang of ['zh-CN','en']){
   await page.goto('/c/document-archive-management/');
   await page.locator('[data-lang="'+lang+'"]').click();
   const list=page.locator(width===1280?'#matrix':'#card-list');
   for(const id of ['paperless-ngx','docspell','papermerge-oss','mayan-edms'])await expect(list.locator('[data-product-id="'+id+'"]')).toBeVisible();
   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
   for(const [id,zh,en] of [
    ['paperless-ngx','远程 OCR 默认关闭','Remote OCR disabled by default'],
    ['docspell','没有细粒度权限管理','no fine-grained permission management'],
    ['papermerge-oss','只搜索元数据而非文档全文','metadata search, not document full-text search'],
    ['mayan-edms','ClamAV 扫描可按文档类型开启，默认关闭','ClamAV configurable by document type, off by default']
   ]){
    await page.goto('/p/document-archive-management/'+id+'/');
    await page.locator('[data-lang="'+lang+'"]').click();
    await expect(page.locator(lang==='en'?'.t-en':'.t-zh').filter({hasText:lang==='en'?en:zh}).first()).toBeVisible();
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
   }
  }
 }
 await page.goto('/categories/document-archive-management.svg');await expect(page.locator('svg')).toBeVisible();
 await testInfo.attach('document-archive-management-cover',{body:await page.screenshot(),contentType:'image/png'});
});
