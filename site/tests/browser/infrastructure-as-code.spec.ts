import {test,expect} from '@playwright/test';
const ids=['terraform','opentofu','pulumi','crossplane','aws-cdk','azure-bicep'];
test('IaC shows license and cloud state boundaries in both display modes',async({page})=>{
 await page.route('**/api/votes?*',r=>r.fulfill({json:{votes:[]}}));
 for(const [width,scope] of [[1280,'#matrix'],[390,'#card-list']] as const)for(const lang of ['zh-CN','en']){
  await page.setViewportSize({width,height:900});await page.goto('/c/infrastructure-as-code/');await page.locator('[data-lang="'+lang+'"]').click();
  await expect(page.locator('[data-infrastructure-as-code-notes]')).toContainText(lang==='zh-CN'?'计划/预览可能读取真实云 API':'Plans/previews may read real cloud APIs');
  for(const id of ids){const row=page.locator(scope+' [data-product-id="'+id+'"]');await expect(row).toBeVisible();await expect(row.locator('[data-product-logo="'+(id==='pulumi'?'verified':'placeholder')+'"]').first()).toBeVisible();}
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 }
 for(const [id,zh,en] of [['terraform','BUSL 非 OSI 开源','BUSL is not OSI open source'],['opentofu','失去密钥不可读','losing keys means loss of access'],['pulumi','不能仅按这个资源数推断整月包费','do not infer full-month inclusions solely from counts'],['crossplane','不可将 Observe','do not treat Observe'],['aws-cdk','CLI/Toolkit 发行独立','CLI/Toolkit has independent releases'],['azure-bicep','与部署相同的 Azure 权限','same Azure permissions as deployment']])for(const lang of ['zh-CN','en']){
  await page.goto('/p/infrastructure-as-code/'+id+'/');await page.locator('[data-lang="'+lang+'"]').click();await expect(page.locator('main')).toContainText(lang==='zh-CN'?zh:en);await expect(page.locator('.detail-hero [data-product-logo="'+(id==='pulumi'?'verified':'placeholder')+'"]').first()).toBeVisible();
 }
});
