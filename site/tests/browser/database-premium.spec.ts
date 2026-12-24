import {test,expect} from '@playwright/test';
test.use({extraHTTPHeaders:{'CF-Connecting-IP':'192.0.2.86'}});
test('database clients render responsive comparisons and English scope',async({page})=>{for(const width of [1280,390]){await page.setViewportSize({width,height:900});await page.goto('/c/database-clients/');const list=page.locator(width===1280?'#matrix':'#card-list');for(const id of ['tableplus','datagrip'])await expect(list.locator(`[data-product-id="${id}"]`)).toBeVisible();await page.locator('[data-lang="en"]').click();expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);}await page.goto('/p/database-clients/tableplus/');await expect(page.locator('body')).toContainText('free Windows version has no advanced filters',{useInnerText:true});await page.goto('/p/database-clients/datagrip/');await expect(page.locator('body')).toContainText('Projects intended for commercial benefit');});

test('SQLite web tools show read-only and explicit authentication boundaries bilingually',async({page})=>{
 for(const width of [1280,390]){
  await page.setViewportSize({width,height:900});
  for(const [id,zh,en] of [['sqlite-web','仅设置密码环境变量不等于启用鉴权','defining the password environment variable alone does not enable authentication'],['datasette','默认不要求身份验证','Authentication is not required by default']]){
   await page.goto('/p/database-clients/'+id+'/');
   for(const lang of ['zh-CN','en']){
    await page.locator('[data-lang="'+lang+'"]').click();
    await expect(page.locator(lang==='en'?'.t-en':'.t-zh').filter({hasText:lang==='en'?en:zh}).first()).toBeVisible();
    await expect(page.locator('.feature-row')).toHaveCount(4);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
   }
  }
 }
});
