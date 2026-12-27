import {test,expect} from '@playwright/test';
const ids=['actual-budget','firefly-iii','gnucash','money-manager-ex','ynab'];
test('personal budgets show plan prices, region and data-ownership boundaries',async({page})=>{
 await page.route('**/api/votes?*',r=>r.fulfill({json:{votes:[]}}));
 for(const [width,scope] of [[1280,'#matrix'],[390,'#card-list']] as const)for(const lang of ['zh-CN','en']){
  await page.setViewportSize({width,height:900});await page.goto('/c/personal-budget-tools/');await page.locator('[data-lang="'+lang+'"]').click();
  await expect(page.locator('[data-personal-budget-notes]')).toContainText(lang==='zh-CN'?'文件导入不等于银行直连':'statement import is not a direct bank connection');
  for(const id of ids){const row=page.locator(scope+' [data-product-id="'+id+'"]');await expect(row).toBeVisible();await expect(row.locator(`[data-product-logo="${['firefly-iii','gnucash'].includes(id)?'verified':'placeholder'}"]`).first()).toBeVisible();}
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 }
 for(const [id,zh,en] of [['actual-budget','银行 token 存于服务端明文','plaintext server-stored bank tokens'],['firefly-iii','不直接连接银行','does not connect to banks directly'],['gnucash','未内置账本密码加密','No built-in ledger password encryption'],['money-manager-ex','大陆 iOS 商店','mainland China iOS listing'],['ynab','无持续免费档','No perpetual free tier']])for(const lang of ['zh-CN','en']){
  await page.goto('/p/personal-budget-tools/'+id+'/');await page.locator('[data-lang="'+lang+'"]').click();await expect(page.locator('main')).toContainText(lang==='zh-CN'?zh:en);await expect(page.locator(`.detail-hero [data-product-logo="${['firefly-iii','gnucash'].includes(id)?'verified':'placeholder'}"]`)).toBeVisible();
  if(id==='ynab'){await expect(page.locator('main')).toContainText('109');await expect(page.locator('main')).toContainText('14.99');}
 }
});
