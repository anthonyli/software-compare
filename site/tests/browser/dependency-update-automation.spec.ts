import {test,expect} from '@playwright/test';
test('dependency update tools show bilingual hosting, lockfile and execution boundaries',async({page})=>{
 for(const width of [1280,390]){
  await page.setViewportSize({width,height:900});
  for(const lang of ['zh-CN','en']){
   await page.goto('/c/dependency-update-automation/');
   await page.locator('[data-lang="'+lang+'"]').click();
   const list=page.locator(width===1280?'#matrix':'#card-list');
   for(const id of ['dependabot','renovate','npm-check-updates','updatecli'])await expect(list.locator('[data-product-id="'+id+'"]')).toBeVisible();
   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
   for(const [id,zh,en] of [
    ['dependabot','独立 CLI 只产生变更差异','standalone CLI produces diffs, not PRs'],
    ['renovate','组织1并发、活跃仓库每4小时调度','1 concurrent job/org, active repos every 4 hours'],
    ['npm-check-updates','doctor 模式会实际安装及运行测试','Doctor mode actually installs and runs tests'],
    ['updatecli','pipeline diff 仍会运行 shell 插件','pipeline diff can still run shell plugins'],
   ]){
    await page.goto('/p/dependency-update-automation/'+id+'/');
    await page.locator('[data-lang="'+lang+'"]').click();
    await expect(page.locator('main').getByText(lang==='en'?en:zh,{exact:false}).first()).toBeVisible();
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
   }
  }
 }
});
