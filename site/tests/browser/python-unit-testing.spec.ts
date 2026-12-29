import {test,expect} from '@playwright/test';
const ids=['pytest','python-unittest','python-doctest','nose2','hypothesis'];
for(const [width,scope] of [[1280,'#matrix'],[390,'#card-list']] as const)for(const lang of ['zh-CN','en'])test(`Python testing ${width} ${lang}`,async({page})=>{
 await page.route('**/api/votes?*',r=>r.fulfill({json:{votes:[]}}));
 await page.setViewportSize({width,height:900});
 await page.goto('/c/python-unit-testing/');
 await page.locator(`[data-lang="${lang}"]`).click();await expect(page.locator('[data-python-unit-testing-notes]')).toContainText(lang==='zh-CN'?'属性测试生成输入':'Property tests sample generated inputs');
 for(const id of ids) {const row=page.locator(`${scope} [data-product-id="${id}"]`);await expect(row).toBeVisible();await expect(row.locator(`[data-product-logo="${['pytest','hypothesis'].includes(id)?'verified':'placeholder'}"]`).first()).toBeVisible()}
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 for(const [id,zh,en] of [['pytest','并行需 pytest-xdist','Parallelism needs pytest-xdist'],['python-unittest','无独立 GitHub Star','without separate GitHub stars'],['python-doctest','不替代完整单元测试','not a replacement for full unit tests'],['nose2','默认未加载','disabled by default'],['hypothesis','而非每个生成输入','not once per generated input']]){
  await page.goto(`/p/python-unit-testing/${id}/`);await expect(page.locator('main')).toContainText(lang==='zh-CN'?zh:en);await expect(page.locator(`.detail-hero [data-product-logo="${['pytest','hypothesis'].includes(id)?'verified':'placeholder'}"]`)).toBeVisible();expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true)
 }
});
