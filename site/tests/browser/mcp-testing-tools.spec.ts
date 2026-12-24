import {test,expect} from '@playwright/test';
test('MCP debugging category and edition limits are readable in both languages and layouts',async({page},testInfo)=>{
 for(const width of [1280,390]){
  await page.setViewportSize({width,height:900});
  for(const lang of ['zh-CN','en']){
   await page.goto('/c/mcp-testing-tools/');
   await page.locator('[data-lang="'+lang+'"]').click();
   const list=page.locator(width===1280?'#matrix':'#card-list');
   for(const id of ['mcp-inspector','mcpjam','philschmid-mcp-cli']) await expect(list.locator('[data-product-id="'+id+'"]')).toBeVisible();
   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
   for(const [id,zh,en] of [
    ['mcp-inspector','未加密的本地秘密文件','secrets may be stored unencrypted'],
    ['mcpjam','生产需有效 EE 订阅','requires a valid EE subscription'],
    ['philschmid-mcp-cli','Windows 和 Linux ARM 官方包未确认','official Windows and Linux ARM binaries unconfirmed']
   ]){
    await page.goto('/p/mcp-testing-tools/'+id+'/');
    await page.locator('[data-lang="'+lang+'"]').click();
    await expect(page.locator(lang==='en'?'.t-en':'.t-zh').filter({hasText:lang==='en'?en:zh}).first()).toBeVisible();
    if(id==='mcpjam')await expect(page.locator('body')).toContainText(lang==='en'?'Partially open source':'部分开源',{useInnerText:true});
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
   }
  }
 }
 await page.goto('/categories/mcp-testing-tools.svg');
 await expect(page.locator('svg')).toBeVisible();
 await testInfo.attach('mcp-testing-tools-cover',{body:await page.screenshot(),contentType:'image/png'});
});
