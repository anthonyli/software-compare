import {test,expect} from '@playwright/test';
test('workflow development tools show bilingual execution and gating boundaries',async({page})=>{
 for(const width of [1280,390]){
  await page.setViewportSize({width,height:900});
  for(const lang of ['zh-CN','en']){
   await page.goto('/c/github-actions-workflow-tools/');
   await page.locator('[data-lang="'+lang+'"]').click();
   const list=page.locator(width===1280?'#matrix':'#card-list');
   for(const id of ['act-github-actions','actionlint','zizmor','ghalint'])await expect(list.locator('[data-product-id="'+id+'"]')).toBeVisible();
   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
   for(const [id,zh,en] of [
    ['act-github-actions','job.permissions 和 job.timeout-minutes 被忽略','job.permissions and job.timeout-minutes are ignored'],
    ['actionlint','ShellCheck/Pyflakes 是外部程序','ShellCheck/Pyflakes are external programs'],
    ['zizmor','SARIF 输出即使有发现也退出 0','SARIF output exits 0 even with findings'],
    ['ghalint','跳过 SHA 策略但返回 1','skips the SHA policy but exits 1'],
   ]){
    await page.goto('/p/github-actions-workflow-tools/'+id+'/');
    await page.locator('[data-lang="'+lang+'"]').click();
    await expect(page.locator('main').getByText(lang==='en'?en:zh,{exact:false}).first()).toBeVisible();
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
   }
  }
 }
});
