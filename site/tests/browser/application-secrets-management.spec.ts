import {test,expect} from '@playwright/test';
test('secrets managers show bilingual license, identity billing and cloud boundaries',async({page},testInfo)=>{
 for(const width of [1280,390]){
  await page.setViewportSize({width,height:900});
  for(const lang of ['zh-CN','en']){
   await page.goto('/c/application-secrets-management/');
   await page.locator('[data-lang="'+lang+'"]').click();
   const list=page.locator(width===1280?'#matrix':'#card-list');
   for(const id of ['hashicorp-vault','openbao','infisical','doppler'])await expect(list.locator('[data-product-id="'+id+'"]')).toBeVisible();
   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
   for(const [id,zh,en] of [
    ['hashicorp-vault','公布后四年转换 MPL-2.0','converts to MPL-2.0 four years after publication'],
    ['openbao','从内置改为外部插件','from built-in to external plugins'],
    ['infisical','30 题 45 分钟考试达到 80%','30-question 45-minute exam with 80%'],
    ['doppler','离线使用是之前内容而非实时更新','Offline uses previous content, not live updates']
   ]){
    await page.goto('/p/application-secrets-management/'+id+'/');
    await page.locator('[data-lang="'+lang+'"]').click();
    await expect(page.locator(lang==='en'?'.t-en':'.t-zh').filter({hasText:lang==='en'?en:zh}).first()).toBeVisible();
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
   }
  }
 }
 await page.goto('/categories/application-secrets-management.svg');await expect(page.locator('svg')).toBeVisible();
 await testInfo.attach('application-secrets-management-cover',{body:await page.screenshot(),contentType:'image/png'});
});
