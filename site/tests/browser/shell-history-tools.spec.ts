import {test,expect} from '@playwright/test';
test('shell history tools keep bilingual storage and privacy boundaries',async({page},testInfo)=>{
 for(const width of [1280,390]){
  await page.setViewportSize({width,height:900});
  for(const lang of ['zh-CN','en']){
   await page.goto('/c/shell-history-tools/');
   await page.locator('[data-lang="'+lang+'"]').click();
   const list=page.locator(width===1280?'#matrix':'#card-list');
   for(const id of ['atuin','mcfly','hstr','fzf'])await expect(list.locator('[data-product-id="'+id+'"]')).toBeVisible();
   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
   for(const [id,zh,en] of [
    ['atuin','捕获的输出不随历史同步','captured output is not synced with history'],
    ['mcfly','模糊模式需启用','fuzzy mode is opt-in'],
    ['hstr','不等于阻止秘密写入 Shell 历史','not prevention of secrets entering shell history'],
    ['fzf','Windows 原生二进制不等于官方内置 PowerShell 历史绑定','Native Windows binary does not imply official built-in PowerShell history bindings']
   ]){
    await page.goto('/p/shell-history-tools/'+id+'/');
    await page.locator('[data-lang="'+lang+'"]').click();
    await expect(page.locator(lang==='en'?'.t-en':'.t-zh').filter({hasText:lang==='en'?en:zh}).first()).toBeVisible();
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
   }
  }
 }
 await page.goto('/categories/shell-history-tools.svg');await expect(page.locator('svg')).toBeVisible();
 await testInfo.attach('shell-history-tools-cover',{body:await page.screenshot(),contentType:'image/png'});
});
