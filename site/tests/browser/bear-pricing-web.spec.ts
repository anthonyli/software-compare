import {test,expect} from '@playwright/test';
test('Bear displays the new price and iCloud/ADP Web boundaries in both languages',async({page})=>{
 for(const width of [1280,390]){
  await page.setViewportSize({width,height:900});await page.goto('/p/note-taking/bear/');
  for(const lang of ['zh-CN','en']){
   await page.locator('[data-lang="'+lang+'"]').click();
   await expect(page.locator('main .t-'+(lang==='en'?'en':'zh')).filter({hasText:lang==='en'?'US$3.99/month or US$39.99/year':'US$3.99/月或 US$39.99/年'}).first()).toBeVisible();
   await expect(page.locator('main .t-'+(lang==='en'?'en':'zh')).filter({hasText:lang==='en'?'With Apple Advanced Data Protection enabled, Bear Web cannot access notes':'Apple Advanced Data Protection 开启时 Bear Web 无法访问笔记'}).first()).toBeVisible();
   await expect(page.locator('main .t-'+(lang==='en'?'en':'zh')).filter({hasText:lang==='en'?'continuously renewed legacy subscriptions retain their existing rate but exclude Web':'旧订阅连续续订保留原价但不含 Web'}).first()).toBeVisible();
   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  }
 }
});
