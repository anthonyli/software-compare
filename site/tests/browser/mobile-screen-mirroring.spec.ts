import {test,expect} from '@playwright/test';
const rows=[['scrcpy','OTG 仅控制不投屏','OTG is control only'],['qtscrcpy','不属于 QtScrcpy 本体','not QtScrcpy'],['vysor','旧地区页面数值不作为当前价','older localized prices not treated as current'],['iphone-mirroring','欧盟不可用','unavailable in EU'],['phone-link','不支持 iPhone 屏幕镜像','no iPhone screen mirroring'],['airdroid-cast','现代 Mac 不承诺 iPhone 控制','do not promise modern Mac iPhone control']] as const;
test('phone mirroring matrix and cards retain device boundaries and logos',async({page})=>{
 await page.route('**/api/votes?*',r=>r.fulfill({json:{votes:[]}}));
 for(const [width,scope] of [[1280,'#matrix'],[390,'#card-list']] as const)for(const lang of ['zh-CN','en']){
  await page.setViewportSize({width,height:900});await page.goto('/c/mobile-screen-mirroring/');await page.locator('[data-lang="'+lang+'"]').click();await expect(page.locator('html')).toHaveAttribute('lang',lang);await expect(page.locator('[data-mobile-mirroring-notes] '+(lang==='zh-CN'?'.t-zh':'.t-en'))).toBeVisible();
  for(const [id] of rows){const row=page.locator(scope+' [data-product-id="'+id+'"]');await expect(row).toBeVisible();await expect(row.locator('[data-product-logo="'+(id==='scrcpy'?'verified':'placeholder')+'"]').first()).toBeVisible();}
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 }
});
for(const [id,zh,en] of rows)test('phone mirroring product boundaries bilingual: '+id,async({page})=>{
 await page.route('**/api/votes?*',r=>r.fulfill({json:{votes:[]}}));await page.goto('/p/mobile-screen-mirroring/'+id+'/');
 for(const lang of ['zh-CN','en']){await page.locator('[data-lang="'+lang+'"]').click();await expect(page.locator('html')).toHaveAttribute('lang',lang);await expect(page.locator('main '+(lang==='zh-CN'?'.t-zh':'.t-en')+':visible').filter({hasText:lang==='zh-CN'?zh:en}).first()).toBeVisible();}
});
