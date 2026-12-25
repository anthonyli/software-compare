import {test,expect} from '@playwright/test';
test('Git hook managers show bilingual hook and source trust boundaries',async({page})=>{
 for(const width of [1280,390]){
  await page.setViewportSize({width,height:900});
  for(const lang of ['zh-CN','en']){
   await page.goto('/c/git-hook-managers/');
   await page.locator('[data-lang="'+lang+'"]').click();
   const list=page.locator(width===1280?'#matrix':'#card-list');
   for(const id of ['pre-commit','lefthook','husky','prek'])await expect(list.locator('[data-product-id="'+id+'"]')).toBeVisible();
   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
   for(const [id,zh,en] of [
    ['pre-commit','首个符合条件的引用返回','returns on the first qualifying ref'],
    ['lefthook','refetch 失败时记录警告','refetch failure warns'],
    ['husky','Windows 脚本需兼容 POSIX shell','Windows scripts need POSIX shell compatibility'],
    ['prek','只检查第一个有待检查提交的引用','checks only the first ref with commits to check'],
   ]){
    await page.goto('/p/git-hook-managers/'+id+'/');
    await page.locator('[data-lang="'+lang+'"]').click();
    await expect(page.locator('main').getByText(lang==='en'?en:zh,{exact:false}).first()).toBeVisible();
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
   }
  }
 }
});
