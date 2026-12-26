import {test,expect} from '@playwright/test';
const ids=['promptfoo','deepeval','ragas','inspect-ai','evalscope'];
test('LLM evaluation showcases local frameworks and hosted limits',async({page})=>{
 await page.route('**/api/votes?*',r=>r.fulfill({json:{votes:[]}}));
 for(const [width,scope] of [[1280,'#matrix'],[390,'#card-list']] as const)for(const lang of ['zh-CN','en']){
  await page.setViewportSize({width,height:900});await page.goto('/c/llm-evaluation-tools/');await page.locator('[data-lang="'+lang+'"]').click();
  await expect(page.locator('[data-llm-evaluation-notes]')).toContainText(lang==='zh-CN'?'本地评估不等于无网络':'Local evals are not inherently offline');
  for(const id of ids){const row=page.locator(scope+' [data-product-id="'+id+'"]');await expect(row).toBeVisible();await expect(row.locator('[data-product-logo="placeholder"]').first()).toBeVisible();}
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 }
 for(const [id,zh,en] of [['promptfoo','不等于一般质量评估次数','not general quality-evaluation limits'],['deepeval','不是本地库额度','not local library limits'],['ragas','RAGAS_DO_NOT_TRACK=true','RAGAS_DO_NOT_TRACK=true'],['inspect-ai','隔离环境必须显式绑定与配置','sandbox environments need explicit binding/configuration'],['evalscope','切勿对公共生产 API 压测','not public production APIs']])for(const lang of ['zh-CN','en']){
  await page.goto('/p/llm-evaluation-tools/'+id+'/');await page.locator('[data-lang="'+lang+'"]').click();await expect(page.locator('main')).toContainText(lang==='zh-CN'?zh:en);await expect(page.locator('.detail-hero [data-product-logo="placeholder"]')).toBeVisible();
 }
});
