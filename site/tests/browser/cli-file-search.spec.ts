import {test,expect} from '@playwright/test';
test('CLI search products retain bilingual matching and write boundaries',async({page},testInfo)=>{
 for(const width of [1280,390]){
  await page.setViewportSize({width,height:900});
  for(const lang of ['zh-CN','en']){
   await page.goto('/c/cli-file-search/');
   await page.locator('[data-lang="'+lang+'"]').click();
   const list=page.locator(width===1280?'#matrix':'#card-list');
   for(const id of ['ripgrep','fd','ugrep','the-silver-searcher','ast-grep'])await expect(list.locator('[data-product-id="'+id+'"]')).toBeVisible();
   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
   for(const [id,zh,en] of [
    ['ripgrep','--replace 只修改输出，不改写源文件','--replace changes output only, does not edit source files'],
    ['fd','没有内置文件内容检索','No built-in content search'],
    ['ugrep','ugrep 本身不使用默认配置','ugrep itself does not use default config'],
    ['the-silver-searcher','无可核实精确发布时刻','exact publication time unverified'],
    ['ast-grep','显式 update-all 会直接接受修改','explicit update-all accepts changes directly']
   ]){
    await page.goto('/p/cli-file-search/'+id+'/');
    await page.locator('[data-lang="'+lang+'"]').click();
    await expect(page.locator(lang==='en'?'.t-en':'.t-zh').filter({hasText:lang==='en'?en:zh}).first()).toBeVisible();
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
   }
  }
 }
 await page.goto('/categories/cli-file-search.svg');await expect(page.locator('svg')).toBeVisible();
 await testInfo.attach('cli-file-search-cover',{body:await page.screenshot(),contentType:'image/png'});
});
