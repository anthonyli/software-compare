import {test,expect} from '@playwright/test';
test('CLI diff viewers present bilingual review and mutation boundaries',async({page})=>{
 for(const width of [1280,390]){
  await page.setViewportSize({width,height:900});
  for(const lang of ['zh-CN','en']){
   await page.goto('/c/cli-diff-tools/');
   await page.locator('[data-lang="'+lang+'"]').click();
   const list=page.locator(width===1280?'#matrix':'#card-list');
   for(const id of ['git-delta','difftastic','diff-so-fancy','icdiff'])await expect(list.locator('[data-product-id="'+id+'"]')).toBeVisible();
   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
   for(const [id,zh,en] of [
    ['git-delta','裸运行 delta 会进入实验 TUI','running delta alone in a Git repository opens the experimental TUI'],
    ['difftastic','不是语义等价证明','Not proof of semantic equivalence'],
    ['diff-so-fancy','--patch 用于 Git interactive.diffFilter','--patch is for Git interactive.diffFilter'],
    ['icdiff','--patch 是兼容选项','--patch is a compatibility option'],
   ]){
    await page.goto('/p/cli-diff-tools/'+id+'/');
    await page.locator('[data-lang="'+lang+'"]').click();
    await expect(page.locator('main').getByText(lang==='en'?en:zh,{exact:false}).first()).toBeVisible();
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
   }
  }
 }
});
