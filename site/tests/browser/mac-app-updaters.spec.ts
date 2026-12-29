import {test,expect} from '@playwright/test';
test('Mac app updater catalog distinguishes source coverage, free scans, privacy, and retirement',async({page})=>{
 for(const width of [1280,390]){
  await page.setViewportSize({width,height:900});
  for(const lang of ['zh-CN','en']){
   await page.goto('/c/mac-app-updaters/');await page.locator('[data-lang="'+lang+'"]').click();
   await expect(page.locator('[data-mac-app-updaters-notes]')).toContainText(lang==='en'?'MacUpdater 3 is no longer maintained':'MacUpdater 3 已停止维护',{useInnerText:true});
   const list=page.locator(width===1280?'#matrix':'#card-list');
   for(const id of ['latest-app-updater','updatest','upto-mac','floodtide','version-tracker-mac','macupdater'])await expect(list.locator('[data-product-id="'+id+'"]')).toBeVisible();
   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
   for(const [id,zh,en] of [['latest-app-updater','0.12-beta2','0.12-beta2'],['updatest','免费用户也如此','even on free'],['upto-mac','取消后保留当前版本及本地功能','Cancellation retains the installed version and local features'],['floodtide','默认共享','shared by default'],['version-tracker-mac','每个使用账户独立计席','One seat per user account'],['macupdater','计划保留至 2026-12-31','planned through 2026-12-31']]){
    await page.goto('/p/mac-app-updaters/'+id+'/');await page.locator('[data-lang="'+lang+'"]').click();
    await expect(page.locator(lang==='en'?'.t-en':'.t-zh').filter({hasText:lang==='en'?en:zh}).first()).toBeVisible();
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
   }
  }
 }
 await page.goto('/categories/mac-app-updaters.svg');await expect(page.locator('svg')).toBeVisible();
});
