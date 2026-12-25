import {test,expect} from '@playwright/test';
test('agent code intelligence shows bilingual distinct projects and editing boundaries',async({page})=>{
 for(const width of [1280,390]){
  await page.setViewportSize({width,height:900});
  for(const lang of ['zh-CN','en']){
   await page.goto('/c/agent-code-intelligence/');
   await page.locator('[data-lang="'+lang+'"]').click();
   const list=page.locator(width===1280?'#matrix':'#card-list');
   for(const id of ['codegraph','codebase-memory-mcp','serena','codegraph-ai'])await expect(list.locator('[data-product-id="'+id+'"]')).toBeVisible();
   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
   for(const [id,zh,en] of [
    ['codegraph','默认 MCP 只列 codegraph_explore','Default MCP lists only codegraph_explore'],
    ['codebase-memory-mcp','标准 native 发布内置 CBM Lens','Standard native releases embed CBM Lens'],
    ['serena','不阻止 REPL 代码改文件','does not prevent REPL code modifying files'],
    ['codegraph-ai','默认社区构建支持 32 种语言','Default Community build supports 32 languages'],
   ]){
    await page.goto('/p/agent-code-intelligence/'+id+'/');
    await page.locator('[data-lang="'+lang+'"]').click();
    await expect(page.locator('main').getByText(lang==='en'?en:zh,{exact:false}).first()).toBeVisible();
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
   }
  }
 }
});
