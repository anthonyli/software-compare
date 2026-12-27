import {test,expect} from '@playwright/test';
const rows=[['truenas-ce','普通用户推荐 25.10.10','General recommendation stays 25.10.10'],['unraid','到期阵列停止','array stops on expiry'],['openmediavault','实际安装源何时分发未核实','actual repository distribution time unverified'],['xigmanas','最新正式下载 14.5.0.5.10747','Latest official download 14.5.0.5.10747'],['rockstor','自愿，不要求订阅','voluntary, not required'],['zimaos','不能按 CasaOS','CasaOS component licenses do not prove'],['fnos','每31天重置','per 31 days']] as const;
test('NAS OS matrix and cards retain seven fallback marks and storage boundaries',async({page})=>{
 await page.route('**/api/votes?*',r=>r.fulfill({json:{votes:[]}}));
 for(const [width,scope] of [[1280,'#matrix'],[390,'#card-list']] as const)for(const lang of ['zh-CN','en']){
  await page.setViewportSize({width,height:900});await page.goto('/c/nas-operating-systems/');await page.locator('[data-lang="'+lang+'"]').click();await expect(page.locator('html')).toHaveAttribute('lang',lang);await expect(page.locator('[data-nas-os-notes] '+(lang==='zh-CN'?'.t-zh':'.t-en'))).toBeVisible();
  for(const [id] of rows){const row=page.locator(scope+' [data-product-id="'+id+'"]');await expect(row).toBeVisible();await expect(row.locator('[data-product-logo="placeholder"]').first()).toBeVisible();}
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 }
});
for(const [id,zh,en] of rows)test('NAS OS boundary bilingual: '+id,async({page})=>{
 await page.route('**/api/votes?*',r=>r.fulfill({json:{votes:[]}}));await page.goto('/p/nas-operating-systems/'+id+'/');
 for(const lang of ['zh-CN','en']){await page.locator('[data-lang="'+lang+'"]').click();await expect(page.locator('html')).toHaveAttribute('lang',lang);await expect(page.locator('main '+(lang==='zh-CN'?'.t-zh':'.t-en')+':visible').filter({hasText:lang==='zh-CN'?zh:en}).first()).toBeVisible();}
});
