import {test,expect} from '@playwright/test';
const rows=[['jira-cloud','不是 150 条规则运行次数','not 150 rule executions'],['linear','单个 issue 不在时间线','individual issues are not on timeline'],['trello','不可直接还原看板','cannot directly recreate a board'],['asana-work-management','2 席起 $263.76/年','two-seat minimum $263.76/year'],['clickup','不把标准模型不限量','unlimited standard models are not unlimited premium models'],['monday-work-management','6 人应选 10 席','six users need ten seats']];
test('hosted project management exposes seats, quotas and plan boundaries in both locales',async({page})=>{
 await page.route('**/api/votes?*',r=>r.fulfill({json:{votes:[]}}));
 for(const [width,scope] of [[1280,'#matrix'],[390,'#card-list']] as const)for(const lang of ['zh-CN','en']){
  await page.setViewportSize({width,height:900});await page.goto('/c/cloud-team-project-management/');await page.locator('[data-lang="'+lang+'"]').click();await expect(page.locator('html')).toHaveAttribute('lang',lang);
  const note=page.locator('[data-cloud-team-project-management-notes] '+(lang==='zh-CN'?'.t-zh':'.t-en'));await expect(note).toBeVisible();await expect(note).toContainText(lang==='zh-CN'?'最低席位':'minimum seats',{useInnerText:true});
  for(const [id] of rows){const row=page.locator(scope+' [data-product-id="'+id+'"]');await expect(row).toBeVisible();await expect(row.locator(`[data-product-logo="${['jira-cloud','linear','trello'].includes(id)?'verified':'placeholder'}"]`).first()).toBeVisible();}
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 }
 for(const [id,zh,en] of rows)for(const lang of ['zh-CN','en']){
  await page.goto('/p/cloud-team-project-management/'+id+'/');await page.locator('[data-lang="'+lang+'"]').click();await expect(page.locator('html')).toHaveAttribute('lang',lang);
  await expect(page.locator('main '+(lang==='zh-CN'?'.t-zh':'.t-en')+':visible').filter({hasText:lang==='zh-CN'?zh:en}).first()).toBeVisible();
 }
});
