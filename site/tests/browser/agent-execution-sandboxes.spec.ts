import {test,expect} from '@playwright/test';
test('agent sandboxes show bilingual isolation and provider limits',async({page})=>{
 for(const width of [1280,390]){
  await page.setViewportSize({width,height:900});
  for(const lang of ['zh-CN','en']){
   await page.goto('/c/agent-execution-sandboxes/');
   await page.locator('[data-lang="'+lang+'"]').click();
   const list=page.locator(width===1280?'#matrix':'#card-list');
   for(const id of ['anthropic-sandbox-runtime','pydantic-monty','gvisor','firecracker','nsjail'])await expect(list.locator('[data-product-id="'+id+'"]')).toBeVisible();
   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
   for(const [id,zh,en] of [
    ['anthropic-sandbox-runtime','研究预览','research preview'],
    ['pydantic-monty','宿主函数运行在沙箱外','host functions run outside the sandbox'],
    ['gvisor','硬件侧信道','hardware side channels'],
    ['firecracker','无快照、暂停/恢复及内存超分','no snapshots, pause/resume or memory overcommit'],
    ['nsjail','不是 Google 官方产品','not an official Google product'],
   ]){
    await page.goto('/p/agent-execution-sandboxes/'+id+'/');
    await page.locator('[data-lang="'+lang+'"]').click();
    await expect(page.locator('main').getByText(lang==='en'?en:zh,{exact:false}).first()).toBeVisible();
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
   }
  }
 }
});
