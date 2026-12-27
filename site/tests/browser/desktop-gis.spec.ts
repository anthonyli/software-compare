import {test,expect} from '@playwright/test';
const rows=[['qgis','长期维护版 3.44.17','LTR 3.44.17'],['grass-gis','Python 版本提高至 3.11','minimum Python to 3.11'],['saga-gis','9.15.0 官方另列 macOS 压缩包','9.15.0 official macOS archive'],['geoda','分析仍以第一加载图层为主','analysis focuses on first loaded layer'],['arcgis-pro','21 天试用含 400 credits','21-day trial includes 400 credits'],['global-mapper','令牌有效期未核实','token validity unverified']] as const;
test('desktop GIS matrix and mobile cards retain six rows, category note and sourced GRASS icon',async({page})=>{
 await page.route('**/api/votes?*',r=>r.fulfill({json:{votes:[]}}));
 for(const [width,scope] of [[1280,'#matrix'],[390,'#card-list']] as const)for(const lang of ['zh-CN','en']){
  await page.setViewportSize({width,height:900});await page.goto('/c/desktop-gis/');await page.locator('[data-lang="'+lang+'"]').click();await expect(page.locator('html')).toHaveAttribute('lang',lang);await expect(page.locator('[data-desktop-gis-notes] '+(lang==='zh-CN'?'.t-zh':'.t-en'))).toBeVisible();
  for(const [id] of rows){const row=page.locator(scope+' [data-product-id="'+id+'"]');await expect(row).toBeVisible();const logo=row.locator('[data-product-logo="'+(['grass-gis','qgis','saga-gis'].includes(id)?'verified':'placeholder')+'"]').first();await expect(logo).toBeVisible();if(id==='grass-gis'){const img=logo.locator('img');await expect(img).toHaveAttribute('src','/product-logos/grass-gis.png');await expect.poll(()=>img.evaluate((el:HTMLImageElement)=>el.complete&&el.naturalWidth===808)).toBe(true)}}
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 }
});
for(const [id,zh,en] of rows)test('desktop GIS bilingual product boundaries: '+id,async({page})=>{
 await page.route('**/api/votes?*',r=>r.fulfill({json:{votes:[]}}));await page.goto('/p/desktop-gis/'+id+'/');
 for(const lang of ['zh-CN','en']){await page.locator('[data-lang="'+lang+'"]').click();await expect(page.locator('html')).toHaveAttribute('lang',lang);await expect(page.locator('main '+(lang==='zh-CN'?'.t-zh':'.t-en')+':visible').filter({hasText:lang==='zh-CN'?zh:en}).first()).toBeVisible();}
 if(id==='grass-gis'){const img=page.locator('.detail-hero [data-product-logo="verified"] img').first();await expect(img).toHaveAttribute('src','/product-logos/grass-gis.png');await expect.poll(()=>img.evaluate((el:HTMLImageElement)=>el.complete&&el.naturalWidth===808)).toBe(true);}
});
