import {test,expect} from '@playwright/test';
const rows=[['openproject','最低 €357','EUR 357/year'],['plane','各 12 人/空间','12 members/workspace each'],['taiga','原生工时记录缺失','no native time tracking'],['redmine','第 2 版或更高版本','version 2 or later'],['leantime','不等同工时报表 CSV','distinct from time-report CSV'],['kanboard','Web 插件安装默认关闭','web plugin installation off by default']];
test('team project management distinguishes self-host core and commercial tiers',async({page})=>{
 await page.route('**/api/votes?*',r=>r.fulfill({json:{votes:[]}}));
 for(const [width,scope] of [[1280,'#matrix'],[390,'#card-list']] as const)for(const lang of ['zh-CN','en']){
  await page.setViewportSize({width,height:900});await page.goto('/c/self-hosted-project-management/');await page.locator('[data-lang="'+lang+'"]').click();await expect(page.locator('html')).toHaveAttribute('lang',lang);
  const note=page.locator('[data-self-hosted-project-management-notes] '+(lang==='zh-CN'?'.t-zh':'.t-en'));await expect(note).toBeVisible();await expect(note).toContainText(lang==='zh-CN'?'而非个人待办清单':'rather than personal to-do lists',{useInnerText:true});
  for(const [id] of rows){const row=page.locator(scope+' [data-product-id="'+id+'"]');await expect(row).toBeVisible();await expect(row.locator('[data-product-logo="'+(['openproject','redmine','kanboard'].includes(id)?'verified':'placeholder')+'"]').first()).toBeVisible();}
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 }
 for(const [id,zh,en] of rows)for(const lang of ['zh-CN','en']){
  await page.goto('/p/self-hosted-project-management/'+id+'/');await page.locator('[data-lang="'+lang+'"]').click();await expect(page.locator('html')).toHaveAttribute('lang',lang);
  const visible=page.locator('main '+(lang==='zh-CN'?'.t-zh':'.t-en')+':visible').filter({hasText:lang==='zh-CN'?zh:en});await expect(visible.first()).toBeVisible();
  if(['openproject','redmine','kanboard'].includes(id)){const img=page.locator('.detail-hero [data-product-logo="verified"] img');await expect(img).toHaveAttribute('src','/product-logos/'+id+'.webp');await expect.poll(()=>img.evaluate((e:HTMLImageElement)=>e.complete&&e.naturalWidth>0)).toBe(true);}
 }
});
