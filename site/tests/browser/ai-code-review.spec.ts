import {test,expect} from '@playwright/test';
const rows=[['coderabbit','私有 PR 仅摘要','private PR summaries only'],['greptile','匿名化数据可能训练','de-identified data may train'],['qodo','100次/工作空间/日','100 per workspace/day'],['pr-agent','不会向托管 PR 发评论','not hosted PR comments'],['alibaba-open-code-review','本地 JSONL','local JSONL'],['codeant-ai','公司每月50','50 AI PR reviews/company/month'],['github-copilot','GitHub PR 审查不含','GitHub PR review not included']] as const;
test('AI code review matrix and mobile card keep original responsive layout',async({page})=>{
 await page.route('**/api/votes?*',r=>r.fulfill({json:{votes:[]}}));
 for(const [width,scope] of [[1280,'#matrix'],[390,'#card-list']] as const) for(const lang of ['zh-CN','en']){
  await page.setViewportSize({width,height:900});await page.goto('/c/ai-code-review/');await page.locator('[data-lang="'+lang+'"]').click();await expect(page.locator('html')).toHaveAttribute('lang',lang);
  await expect(page.locator('[data-ai-code-review-notes] '+(lang==='zh-CN'?'.t-zh':'.t-en'))).toBeVisible();
  for(const [id] of rows){const row=page.locator(scope+' [data-product-id="'+id+'"]');await expect(row).toBeVisible();await expect(row.locator('[data-product-logo="'+(['greptile','coderabbit'].includes(id)?'verified':'placeholder')+'"]').first()).toBeVisible();}
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 }
});
for(const [id,zh,en] of rows)test('AI review boundary bilingual: '+id,async({page})=>{
 await page.route('**/api/votes?*',r=>r.fulfill({json:{votes:[]}}));await page.goto('/p/ai-code-review/'+id+'/');
 for(const lang of ['zh-CN','en']){await page.locator('[data-lang="'+lang+'"]').click();await expect(page.locator('html')).toHaveAttribute('lang',lang);await expect(page.locator('main '+(lang==='zh-CN'?'.t-zh':'.t-en')+':visible').filter({hasText:lang==='zh-CN'?zh:en}).first()).toBeVisible();}
});
test('original Copilot product page retains cross-link to review context',async({page})=>{
 await page.route('**/api/votes?*',r=>r.fulfill({json:{votes:[]}}));await page.goto('/p/ai-coding/github-copilot/');
 await expect(page.locator('a[href="/p/ai-code-review/github-copilot/"]').first()).toBeVisible();
});

test('GitHub Copilot coding and code review both display metered plans',async({page})=>{
 for(const [path,zh,en] of [
  ['ai-coding/github-copilot','每月 2000 次补全','2,000 monthly completions'],
  ['ai-code-review/github-copilot','GitHub PR 审查不含','GitHub PR review not included'],
 ] as const){
  await page.setViewportSize({width:390,height:900});
  await page.goto('/p/'+path+'/');
  for(const lang of ['zh-CN','en']){
   await page.locator('[data-lang="'+lang+'"]').click();
   await expect(page.locator(lang==='en'?'.t-en':'.t-zh').filter({hasText:lang==='en'?en:zh}).first()).toBeVisible();
   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  }
 }
});
