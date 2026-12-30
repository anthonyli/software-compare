import {test,expect} from '@playwright/test';
test('Duplicate file finder scope, licensing and recoverable cleanup guidance is bilingual', async ({page})=>{
 for(const width of [1280,390]){
  await page.setViewportSize({width,height:900});
  for(const lang of ['zh-CN','en']){
   await page.goto('/c/duplicate-file-finders/');await page.locator('[data-lang="'+lang+'"]').click();
   await expect(page.locator('[data-duplicate-file-notes]')).toContainText(lang==='en'?'Hard links share data':'硬链接共享同一数据',{useInnerText:true});
   const list=page.locator(width===1280?'#matrix':'#card-list');
   for(const id of ['czkawka','dupeguru','fdupes','alldup','gemini-2','nektony-duplicate-file-finder','fclones'])await expect(list.locator('[data-product-id="'+id+'"]')).toBeVisible();
   for(const id of ['czkawka','dupeguru'])await expect(list.locator('[data-product-id="'+id+'"] [data-product-logo="verified"]')).toBeVisible();
   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
   for(const [id,zh,en] of [['czkawka','当前 master 包声明 MIT','MIT on current master'],['dupeguru','新提交不等同新稳定版','ongoing commits do not constitute a new stable release'],['fdupes','跟随符号链接会导致数据丢失','following symlinks can lose data'],['alldup','个人及企业可免费使用','free personal and business use'],['gemini-2','500 MB，不是每月额度','500 MB, not a monthly allowance'],['nektony-duplicate-file-finder','官网版本提供 2 天全功能试用','two-day full trial'],['fclones','完整哈希不是逐字节一致性校验','Full hashing is not byte-for-byte verification']]){
    await page.goto('/p/duplicate-file-finders/'+id+'/');await page.locator('[data-lang="'+lang+'"]').click();
    await expect(page.locator(lang==='en'?'.t-en':'.t-zh').filter({hasText:lang==='en'?en:zh}).first()).toBeVisible();
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
   }
  }
 }
 await page.goto('/categories/duplicate-file-finders.svg');await expect(page.locator('svg')).toBeVisible();
});
