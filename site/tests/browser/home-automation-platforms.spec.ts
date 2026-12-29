import {test,expect} from '@playwright/test';
const rows=[['home-assistant','取消后本地核心继续运行','cancelling leaves core local operation intact'],['openhab','Java 21','Java 21'],['homebridge','非独立全功能智能家居控制器','not a full standalone home controller'],['iobroker','免费许可限私用且启动需联网验证','private-use only and needs online verification'],['domoticz','当前定价未核实','Current app-store client pricing unverified'],['homey-self-hosted','订阅失效服务器下线','subscription expiry takes server offline']] as const;
test('Smart home platforms matrix and cards retain boundaries and exact logo fallback',async({page})=>{
 await page.route('**/api/votes?*',r=>r.fulfill({json:{votes:[]}}));
 for(const [width,scope] of [[1280,'#matrix'],[390,'#card-list']] as const)for(const lang of ['zh-CN','en']){
  await page.setViewportSize({width,height:900});await page.goto('/c/home-automation-platforms/');await page.locator('[data-lang="'+lang+'"]').click();await expect(page.locator('html')).toHaveAttribute('lang',lang);await expect(page.locator('[data-home-automation-notes] '+(lang==='zh-CN'?'.t-zh':'.t-en'))).toBeVisible();
  for(const [id] of rows){const row=page.locator(scope+' [data-product-id="'+id+'"]');await expect(row).toBeVisible();await expect(row.locator(['openhab','iobroker'].includes(id)?'img[src*="/product-logos/'+id+'.webp"]':'[data-product-logo="placeholder"]').first()).toBeVisible();}
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 }
});
for(const [id,zh,en] of rows)test('Smart home boundary bilingual: '+id,async({page})=>{
 await page.route('**/api/votes?*',r=>r.fulfill({json:{votes:[]}}));await page.goto('/p/home-automation-platforms/'+id+'/');
 for(const lang of ['zh-CN','en']){await page.locator('[data-lang="'+lang+'"]').click();await expect(page.locator('html')).toHaveAttribute('lang',lang);await expect(page.locator('main '+(lang==='zh-CN'?'.t-zh':'.t-en')+':visible').filter({hasText:lang==='zh-CN'?zh:en}).first()).toBeVisible();}
});
