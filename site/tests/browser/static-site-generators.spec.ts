import {test,expect} from '@playwright/test';
const ids=['astro','hugo','jekyll','eleventy','zola','hexo'];
test('static site generators distinguish static from on-demand rendering and related services',async({page})=>{
 await page.route('**/api/votes?*',r=>r.fulfill({json:{votes:[]}}));
 for(const [width,scope] of [[1280,'#matrix'],[390,'#card-list']] as const)for(const lang of ['zh-CN','en']){
  await page.setViewportSize({width,height:900});await page.goto('/c/static-site-generators/');await page.locator('[data-lang="'+lang+'"]').click();
  await expect(page.locator('[data-static-site-generators-notes]')).toContainText(lang==='zh-CN'?'比较生成器本身':'Compare the generators');
  for(const id of ids){const row=page.locator(scope+' [data-product-id="'+id+'"]');await expect(row).toBeVisible();await expect(row.locator(`[data-product-logo="${['astro','eleventy','hexo','jekyll','zola'].includes(id)?'verified':'placeholder'}"]`).first()).toBeVisible();}
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 }
 for(const [id,zh,en] of [['astro','22.23.4+','22.23.4+'],['hugo','可信输入','trusted inputs'],['jekyll','白名单插件','allowlist'],['eleventy','Build Awesome','Build Awesome'],['zola','搜索索引默认关闭','Search index is disabled by default'],['hexo','RSS 与 sitemap 需要插件','RSS and sitemap need plugins']])for(const lang of ['zh-CN','en']){
  await page.goto('/p/static-site-generators/'+id+'/');await page.locator('[data-lang="'+lang+'"]').click();await expect(page.locator('main')).toContainText(lang==='zh-CN'?zh:en);await expect(page.locator(`.detail-hero [data-product-logo="${['astro','eleventy','hexo','jekyll','zola'].includes(id)?'verified':'placeholder'}"]`).first()).toBeVisible();
 }
});
