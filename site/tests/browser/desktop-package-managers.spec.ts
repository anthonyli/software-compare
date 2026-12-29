import {test,expect} from '@playwright/test';
const ids=['homebrew','macports','nix-package-manager','winget','scoop','chocolatey'];
test('desktop package managers distinguish list export, version rollback and commercial licenses',async({page})=>{
 await page.route('**/api/votes?*',r=>r.fulfill({json:{votes:[]}}));
 for(const [width,scope] of [[1280,'#matrix'],[390,'#card-list']] as const)for(const lang of ['zh-CN','en']){
  await page.setViewportSize({width,height:900});await page.goto('/c/desktop-package-managers/');await page.locator('[data-lang="'+lang+'"]').click();
  await expect(page.locator('[data-desktop-package-managers-notes]')).toContainText(lang==='zh-CN'?'导出的软件列表不是用户数据备份':'Exported package lists are not user-data backups');
  for(const id of ids){const row=page.locator(scope+' [data-product-id="'+id+'"]');await expect(row).toBeVisible();await expect(row.locator(`[data-product-logo="${['nix-package-manager','homebrew','macports','scoop'].includes(id)?'verified':'placeholder'}"]`).first()).toBeVisible();}
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 }
 for(const [id,zh,en] of [['homebrew','Brewfile 不提供完整版本锁文件','Brewfiles are not full version lockfiles'],['macports','inactive','inactive'],['nix-package-manager','不等同 NixOS','not NixOS system rollback'],['winget','telemetry.disable','telemetry.disable'],['scoop','portable 目录当作脚本的隔离沙箱','Portable folders are not a script sandbox'],['chocolatey','不得用于组织','not organizations']])for(const lang of ['zh-CN','en']){
  await page.goto('/p/desktop-package-managers/'+id+'/');await page.locator('[data-lang="'+lang+'"]').click();await expect(page.locator('main')).toContainText(lang==='zh-CN'?zh:en);await expect(page.locator(`.detail-hero [data-product-logo="${['nix-package-manager','homebrew','macports','scoop'].includes(id)?'verified':'placeholder'}"]`).first()).toBeVisible();
 }
});
