import {test,expect} from '@playwright/test';
const ids=['git-lfs','dvc','git-annex','datalad','lakefs'];
const mark=(id:string)=>['git-annex','datalad'].includes(id)?'verified':'placeholder';
test('data versioning shows storage, version and license boundaries with official marks',async({page})=>{
 await page.route('**/api/votes?*',r=>r.fulfill({json:{votes:[]}}));
 for(const [width,scope] of [[1280,'#matrix'],[390,'#card-list']] as const)for(const lang of ['zh-CN','en']){
  await page.setViewportSize({width,height:900});await page.goto('/c/data-version-control/');await page.locator('[data-lang="'+lang+'"]').click();
  await expect(page.locator('[data-data-version-control-notes]')).toContainText(lang==='zh-CN'?'版本记录不等于独立备份':'History is not an independent backup');
  for(const id of ids){const row=page.locator(scope+' [data-product-id="'+id+'"]');await expect(row).toBeVisible();await expect(row.locator('[data-product-logo="'+mark(id)+'"]').first()).toBeVisible();}
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 }
 for(const [id,zh,en] of [['git-lfs','10 GiB 存储和 10 GiB 下载流量','10 GiB storage and 10 GiB monthly downloads'],['dvc','DVC_NO_ANALYTICS=true','DVC_NO_ANALYTICS=true'],['git-annex','10.20261221','10.20261221'],['datalad','PyPI 稳定包 1.8.1','PyPI stable 1.8.1'],['lakefs','不能向第三方提供功能','no third-party functionality']])for(const lang of ['zh-CN','en']){
  await page.goto('/p/data-version-control/'+id+'/');await page.locator('[data-lang="'+lang+'"]').click();await expect(page.locator('main')).toContainText(lang==='zh-CN'?zh:en);await expect(page.locator('.detail-hero [data-product-logo="'+mark(id)+'"]').first()).toBeVisible();
 }
});
