import {test,expect} from '@playwright/test';
test('CLI task runners show their bilingual execution and caching boundaries',async({page})=>{
 for(const width of [1280,390]){
  await page.setViewportSize({width,height:900});
  for(const lang of ['zh-CN','en']){
   await page.goto('/c/cli-task-runners/');
   await page.locator('[data-lang="'+lang+'"]').click();
   const list=page.locator(width===1280?'#matrix':'#card-list');
   for(const id of ['just-command-runner','go-task','mise','gnu-make'])await expect(list.locator('[data-product-id="'+id+'"]')).toBeVisible();
   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
   for(const [id,zh,en] of [
    ['just-command-runner','recipes 模式执行','recipes mode to execute'],
    ['go-task','dry-run 解析动态 sh 变量','Dry-run resolves dynamic sh variables'],
    ['mise','产物恢复缓存仍实验性','artifact restoration cache remains experimental'],
    ['gnu-make','dry-run 可执行更新','Dry-run may execute rules'],
   ]){
    await page.goto('/p/cli-task-runners/'+id+'/');
    await page.locator('[data-lang="'+lang+'"]').click();
    await expect(page.locator('main').getByText(lang==='en'?en:zh,{exact:false}).first()).toBeVisible();
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
   }
  }
 }
});
