import {test,expect} from '@playwright/test';
test('habit trackers show bilingual limits, data access and device scope',async({page})=>{
 for(const width of [1280,390]){
  await page.setViewportSize({width,height:900});
  for(const lang of ['zh-CN','en']){
   await page.goto('/c/habit-tracking-tools/');
   await page.locator('[data-lang="'+lang+'"]').click();
   const list=page.locator(width===1280?'#matrix':'#card-list');
   for(const id of ['loop-habit-tracker','habitica','streaks','habitkit'])await expect(list.locator('[data-product-id="'+id+'"]')).toBeVisible();
   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
   for(const [id,zh,en] of [
    ['loop-habit-tracker','无需网络或账户','No network or account required'],
    ['habitica','GPL v3 仅适用于代码','GPL v3 applies to code'],
    ['streaks','最多 24 项习惯','Up to 24 habits'],
    ['habitkit','备份不等于实时多设备同步','backups are not real-time multi-device sync'],
   ]){
    await page.goto('/p/habit-tracking-tools/'+id+'/');
    await page.locator('[data-lang="'+lang+'"]').click();
    await expect(page.locator('main').getByText(lang==='en'?en:zh,{exact:false}).first()).toBeVisible();
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
   }
  }
 }
});
