import {test,expect} from '@playwright/test';
const rows=[
 ['hwinfo','商用仅允许 14 天评估','14-day commercial evaluation'],
 ['hwmonitor','ARM64 1.06 为独立版本','ARM64 1.06 are separate versions'],
 ['libre-hardware-monitor','不能将开发分支的 Linux 库支持当成稳定桌面版 Linux 支持','Linux library support in development does not imply a stable Linux desktop app'],
 ['btop','预编译 Linux 二进制不含 GPU 支持','prebuilt Linux binaries lack GPU support'],
 ['glances-monitor','Glances 5 需 Python 3.11+','Glances 5 requires Python 3.11+'],
 ['mission-center','硬件数据、服务控制及进程信号受系统与沙盒权限限制','Hardware data, service control and process signals depend on OS and sandbox permissions'],
 ['mac-stats','本地监控无需该账号','local monitoring needs no account'],
 ['istat-menus','不买天气也可用系统监控','monitoring works without weather'],
 ['system-stats-cloud','到期自动回免费','reverting to Free automatically'],
] as const;
const real=new Set(['mac-stats','istat-menus','btop']);
test('hardware monitoring matrix and mobile cards retain source boundaries and existing logos',async({page})=>{
 await page.route('**/api/votes?*',r=>r.fulfill({json:{votes:[]}}));
 for(const [width,scope] of [[1280,'#matrix'],[390,'#card-list']] as const)for(const lang of ['zh-CN','en']){
  await page.setViewportSize({width,height:900});await page.goto('/c/hardware-system-monitors/');await page.locator('[data-lang="'+lang+'"]').click();await expect(page.locator('html')).toHaveAttribute('lang',lang);await expect(page.locator('[data-hardware-monitor-notes] '+(lang==='zh-CN'?'.t-zh':'.t-en'))).toBeVisible();
  for(const [id] of rows){const row=page.locator(scope+' [data-product-id="'+id+'"]');await expect(row).toBeVisible();await expect(row.locator(real.has(id)?'img[src*="/product-logos/'+id+'.webp"]':'[data-product-logo="placeholder"]').first()).toBeVisible();}
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 }
});
for(const [id,zh,en] of rows)test('hardware monitor boundary bilingual: '+id,async({page})=>{
 await page.route('**/api/votes?*',r=>r.fulfill({json:{votes:[]}}));await page.goto('/p/hardware-system-monitors/'+id+'/');
 for(const lang of ['zh-CN','en']){await page.locator('[data-lang="'+lang+'"]').click();await expect(page.locator('html')).toHaveAttribute('lang',lang);await expect(page.locator('main '+(lang==='zh-CN'?'.t-zh':'.t-en')+':visible').filter({hasText:lang==='zh-CN'?zh:en}).first()).toBeVisible();}
});
