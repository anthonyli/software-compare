import {test,expect} from '@playwright/test';
test('CLI structured data tools show bilingual formats and editing boundaries',async({page})=>{
 for(const width of [1280,390]){
  await page.setViewportSize({width,height:900});
  for(const lang of ['zh-CN','en']){
   await page.goto('/c/cli-structured-data/');
   await page.locator('[data-lang="'+lang+'"]').click();
   const list=page.locator(width===1280?'#matrix':'#card-list');
   for(const id of ['jq','mikefarah-yq','dasel','fx-json']) await expect(list.locator('[data-product-id="'+id+'"]')).toBeVisible();
   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
   for(const [id,zh,en] of [
    ['jq','--slurp 则将整个输入读为数组','--slurp reads all input into an array'],
    ['mikefarah-yq','替换链接而非目标','a symlink input is replaced rather than its target'],
    ['dasel','交互命令源码仍标 alpha','interactive command is still labeled alpha'],
    ['fx-json','只写 JSON','Writes JSON only'],
   ]){
    await page.goto('/p/cli-structured-data/'+id+'/');
    await page.locator('[data-lang="'+lang+'"]').click();
    await expect(page.locator('main').getByText(lang==='en'?en:zh,{exact:false}).first()).toBeVisible();
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
   }
  }
 }
});
