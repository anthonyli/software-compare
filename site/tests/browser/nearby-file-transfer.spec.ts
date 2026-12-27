import { test, expect } from '@playwright/test';
const rows=[['localsend','不要求互联网或第三方服务器','without Internet or third-party servers'],['pairdrop','不能声称完全零信任','not a zero-trust claim'],['kde-connect','移动端独立发版','mobile editions release independently'],['warpinator','第三方维护','maintained independently'],['apple-airdrop','通过互联网继续','continue over Internet'],['google-quick-share','Google 服务器保留 24 小时','Google server availability for 24 hours']] as const;
test('nearby transfer matrix and cards are bilingual and fit the viewport',async({page})=>{
 await page.route('**/api/votes?*',r=>r.fulfill({json:{votes:[]}}));
 for(const [width,scope] of [[1280,'#matrix'],[390,'#card-list']] as const)for(const lang of ['zh-CN','en']){
  await page.setViewportSize({width,height:900});await page.goto('/c/nearby-file-transfer/');await page.locator('[data-lang="'+lang+'"]').click();await expect(page.locator('html')).toHaveAttribute('lang',lang);
  await expect(page.locator('[data-nearby-transfer-notes] '+(lang==='zh-CN'?'.t-zh':'.t-en'))).toBeVisible();
  for(const [id] of rows){const row=page.locator(scope+' [data-product-id="'+id+'"]');await expect(row).toBeVisible();await expect(row.locator(['warpinator','kde-connect'].includes(id)?'[data-product-logo="verified"]':'[data-product-logo="placeholder"]').first()).toBeVisible();}
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 }
});
for(const [id,zh,en] of rows)test('nearby transfer boundaries bilingual: '+id,async({page})=>{
 await page.route('**/api/votes?*',r=>r.fulfill({json:{votes:[]}}));await page.goto('/p/nearby-file-transfer/'+id+'/');
 for(const lang of ['zh-CN','en']){await page.locator('[data-lang="'+lang+'"]').click();await expect(page.locator('html')).toHaveAttribute('lang',lang);await expect(page.locator('main '+(lang==='zh-CN'?'.t-zh':'.t-en')+':visible').filter({hasText:lang==='zh-CN'?zh:en}).first()).toBeVisible();}
});
