import {test,expect} from '@playwright/test';
test('object storage client category and license boundaries render on desktop and mobile',async({page},testInfo)=>{
 for(const width of [1280,390]){
  await page.setViewportSize({width,height:900});
  for(const lang of ['zh-CN','en']){
   await page.goto('/c/object-storage-clients/');
   await page.locator('[data-lang="'+lang+'"]').click();
   const list=page.locator(width===1280?'#matrix':'#card-list');
   for(const id of ['blob0','cyberduck','cs-browser']) await expect(list.locator('[data-product-id="'+id+'"]')).toBeVisible();
   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
   for(const [id,zh,en] of [
    ['blob0','永久免费单连接','permanent free single connection'],
    ['cyberduck','Linux 不是 Cyberduck GUI','not a Cyberduck GUI platform'],
    ['cs-browser','Pro 永久授权不等于终身免费升级','Perpetual access does not include perpetual free updates']
   ]){
    await page.goto('/p/object-storage-clients/'+id+'/');
    await page.locator('[data-lang="'+lang+'"]').click();
    await expect(page.locator(lang==='en'?'.t-en':'.t-zh').filter({hasText:lang==='en'?en:zh}).first()).toBeVisible();
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
   }
  }
 }
 await page.goto('/categories/object-storage-clients.svg');
 await expect(page.locator('svg')).toBeVisible();
 await testInfo.attach('object-storage-client-cover',{body:await page.screenshot(),contentType:'image/png'});
});
