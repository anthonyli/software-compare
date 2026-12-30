import {test,expect} from '@playwright/test';
test('compiler cache comparison displays four tools and separated storage and execution',async({page})=>{
 for(const width of [1280,390]){
  await page.setViewportSize({width,height:900});
  await page.goto('/c/compiler-cache-tools/');
  const list=page.locator(width===1280?'#matrix':'#card-list');
  for(const lang of ['zh-CN','en']){
   await page.locator('[data-lang="'+lang+'"]').click();
   for(const id of ['sccache','ccache','buildcache','kache'])await expect(list.locator('[data-product-id="'+id+'"]')).toBeVisible();
   await expect(page.locator('[data-compiler-cache-tools-notes] a[href="/c/native-build-tools/"]')).toBeVisible();
   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  }
 }
 for(const [id,zh,en] of [['sccache','增量单元默认不缓存','Incremental units are not cached by default'],['ccache','不是 Rust rustc 缓存','not Rust rustc caching'],['buildcache','5 GiB','5 GiB'],['kache','Windows 可执行文件默认关闭','Windows executable caching defaults off']]){
  await page.goto('/p/compiler-cache-tools/'+id+'/');
  for(const lang of ['zh-CN','en']){
   await page.locator('[data-lang="'+lang+'"]').click();
   await expect(page.locator(lang==='en'?'.t-en':'.t-zh').filter({hasText:lang==='en'?en:zh}).first()).toBeVisible();
   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  }
 }
});
