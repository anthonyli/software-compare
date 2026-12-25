import {test,expect} from '@playwright/test';
test('managed sandboxes distinguish credits, SDK scope and deployment boundaries in both languages',async({page})=>{
 for(const width of [1280,390]){
  await page.setViewportSize({width,height:900});
  for(const lang of ['zh-CN','en']){
   await page.goto('/c/managed-code-sandboxes/');
   await page.locator('[data-lang="'+lang+'"]').click();
   const list=page.locator(width===1280?'#matrix':'#card-list');
   for(const id of ['e2b','daytona','modal-sandboxes','cloudflare-sandboxes'])await expect(list.locator('[data-product-id="'+id+'"]')).toBeVisible();
   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
   for(const [id,zh,en] of [
    ['e2b','每日用量报告','daily usage report'],
    ['daytona','持久磁盘仍按','persistent disk continues'],
    ['modal-sandboxes','最低请求闲置也计费','Minimum requests are billed even when idle'],
    ['cloudflare-sandboxes','不再拥有原 0.x Sandbox 类','no longer owns the old 0.x Sandbox class'],
   ]){
    await page.goto('/p/managed-code-sandboxes/'+id+'/');
    await page.locator('[data-lang="'+lang+'"]').click();
    await expect(page.locator('main').getByText(lang==='en'?en:zh,{exact:false}).first()).toBeVisible();
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
   }
  }
 }
});
