import {test,expect} from '@playwright/test';
test('ocenaudio recording and editing pages agree on license and current official version',async({page})=>{
 await page.route('**/api/votes?*',r=>r.fulfill({json:{votes:[]}}));
 for(const slug of ['audio-editors','audio-recorders']){
  await page.goto('/p/'+slug+'/ocenaudio/');
  await expect(page.locator('main')).toContainText('3.22.5');
  for(const lang of ['zh-CN','en']){
   await page.locator('[data-lang="'+lang+'"]').click();await expect(page.locator('html')).toHaveAttribute('lang',lang);
   const text=lang==='zh-CN'?'官网可免费下载，支持自愿捐赠':'Free download from the official site, with voluntary donations';
   await expect(page.locator('main '+(lang==='zh-CN'?'.t-zh':'.t-en')+':visible').filter({hasText:text}).first()).toBeVisible();
  }
 }
});
