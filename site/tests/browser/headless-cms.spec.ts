import {test,expect} from '@playwright/test';
const rows=[['strapi','托管费用不解锁付费 CMS','Hosting does not unlock paid CMS'],['directus','已激活后断联超7天降 Core','disconnected over 7 days downgrades to Core'],['payload','overrideAccess=true','overrideAccess=true'],['sanity','Content Lake 不能私有部署','Content Lake cannot'],['contentful','Lite Space 加购','Additional Lite Space'],['storyblok','GraphQL Content Delivery API 限 Premium/Elite','GraphQL Content Delivery API Premium/Elite only']] as const;
test('Headless CMS matrix and mobile cards preserve comparison layout',async({page})=>{
 await page.route('**/api/votes?*',r=>r.fulfill({json:{votes:[]}}));
 for(const [width,scope] of [[1280,'#matrix'],[390,'#card-list']] as const) for(const lang of ['zh-CN','en']){
  await page.setViewportSize({width,height:900});await page.goto('/c/content-management-systems/');await page.locator('[data-lang="'+lang+'"]').click();await expect(page.locator('html')).toHaveAttribute('lang',lang);
  await expect(page.locator('[data-content-management-systems-notes] '+(lang==='zh-CN'?'.t-zh':'.t-en'))).toBeVisible();
  for(const [id] of rows){const row=page.locator(scope+' [data-product-id="'+id+'"]');await expect(row).toBeVisible();const logo=row.locator('[data-product-logo="'+(['storyblok','strapi','sanity'].includes(id)?'verified':'placeholder')+'"]').first();await expect(logo).toBeVisible();if(id==='storyblok'){const img=logo.locator('img');await expect(img).toHaveAttribute('src','/product-logos/storyblok.webp');await expect.poll(()=>img.evaluate((el:HTMLImageElement)=>el.complete&&el.naturalWidth>0)).toBe(true)};}
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 }
});
for(const [id,zh,en] of rows)test('Headless CMS product boundaries bilingual: '+id,async({page})=>{
 await page.route('**/api/votes?*',r=>r.fulfill({json:{votes:[]}}));await page.goto('/p/content-management-systems/'+id+'/');
 for(const lang of ['zh-CN','en']){await page.locator('[data-lang="'+lang+'"]').click();await expect(page.locator('html')).toHaveAttribute('lang',lang);await expect(page.locator('main '+(lang==='zh-CN'?'.t-zh':'.t-en')+':visible').filter({hasText:lang==='zh-CN'?zh:en}).first()).toBeVisible();}
});
