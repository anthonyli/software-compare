import {test,expect} from '@playwright/test';
const rows=[['wordpress','WordPress.com 托管不是','WordPress.com hosting is not'],['drupal','不等于 Drupal core 默认包括 Canvas','not a claim that core includes Canvas'],['joomla','每30天登录续期','renewing every 30 days'],['ghost','Stripe 手续费','Stripe fees'],['typo3','没有开箱即用页面 JSON API','no ready-made page JSON API'],['grav','Revisions Pro 付费插件','paid Revisions Pro']] as const;
test('Website CMS matrix and mobile cards preserve original layout',async({page})=>{
 await page.route('**/api/votes?*',r=>r.fulfill({json:{votes:[]}}));
 for(const [width,scope] of [[1280,'#matrix'],[390,'#card-list']] as const) for(const lang of ['zh-CN','en']){
  await page.setViewportSize({width,height:900});await page.goto('/c/content-management-systems/');await page.locator('[data-lang="'+lang+'"]').click();await expect(page.locator('html')).toHaveAttribute('lang',lang);
  await expect(page.locator('[data-content-management-systems-notes] '+(lang==='zh-CN'?'.t-zh':'.t-en'))).toBeVisible();
  for(const [id] of rows){const row=page.locator(scope+' [data-product-id="'+id+'"]');await expect(row).toBeVisible();const logo=row.locator('[data-product-logo="'+(['drupal','grav','wordpress'].includes(id)?'verified':'placeholder')+'"]').first();await expect(logo).toBeVisible();if(id==='drupal'){const img=logo.locator('img');await expect(img).toHaveAttribute('src','/product-logos/drupal.webp');await expect.poll(()=>img.evaluate((el:HTMLImageElement)=>el.complete&&el.naturalWidth>0)).toBe(true)};}
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 }
});
for(const [id,zh,en] of rows)test('Website CMS product boundaries bilingual: '+id,async({page})=>{
 await page.route('**/api/votes?*',r=>r.fulfill({json:{votes:[]}}));await page.goto('/p/content-management-systems/'+id+'/');
 for(const lang of ['zh-CN','en']){await page.locator('[data-lang="'+lang+'"]').click();await expect(page.locator('html')).toHaveAttribute('lang',lang);await expect(page.locator('main '+(lang==='zh-CN'?'.t-zh':'.t-en')+':visible').filter({hasText:lang==='zh-CN'?zh:en}).first()).toBeVisible();}
});
