import {test,expect} from '@playwright/test';
const ids=['asdf','nvm','nvm-for-windows','fnm','pyenv','sdkman','rbenv','volta'];
test('runtime version managers distinguish native Windows, version selection and maintenance',async({page})=>{
 await page.route('**/api/votes?*',r=>r.fulfill({json:{votes:[]}}));
 for(const [width,scope] of [[1280,'#matrix'],[390,'#card-list']] as const)for(const lang of ['zh-CN','en']){
  await page.setViewportSize({width,height:900});await page.goto('/c/runtime-version-managers/');await page.locator('[data-lang="'+lang+'"]').click();
  await expect(page.locator('[data-runtime-version-managers-notes]')).toContainText(lang==='zh-CN'?'mise 已在 CLI 任务运行器分类收录':'mise is already listed under CLI task runners');
  for(const id of ids){const row=page.locator(scope+' [data-product-id="'+id+'"]');await expect(row).toBeVisible();await expect(row.locator('[data-product-logo="placeholder"]').first()).toBeVisible();}
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 }
 for(const [id,zh,en] of [['asdf','Go 重写','rewritten in Go'],['nvm','额外 shell hook','requires a shell hook'],['nvm-for-windows','link 模式切换全局激活链接','link mode switches a shared activation link'],['fnm','按 shell 配置','configure fnm env'],['pyenv','不会自动创建虚拟环境','does not automatically create virtual environments'],['sdkman','独立 native 组件 v0.8.1','native component v0.8.1'],['rbenv','另外的 ruby-build 插件','separate ruby-build plugin'],['volta','推荐迁移 mise','recommend mise']])for(const lang of ['zh-CN','en']){
  await page.goto('/p/runtime-version-managers/'+id+'/');await page.locator('[data-lang="'+lang+'"]').click();await expect(page.locator('main')).toContainText(lang==='zh-CN'?zh:en);await expect(page.locator('.detail-hero [data-product-logo="placeholder"]').first()).toBeVisible();
 }
});
