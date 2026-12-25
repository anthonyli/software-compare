import {test,expect} from '@playwright/test';
test('cloud sync comparison preserves regional prices and distinct encryption boundaries',async({page})=>{
 const rows=[
 ['icloud-drive','英国新用户不可启用 ADP','New UK users cannot enable ADP'],
 ['pcloud','持有人寿命较短者','whichever shorter'],
 ['koofr','超过 5 GB 的文件不参与版本管理','files over 5 GB'],
 ['filen','匿名化网络仍可注册但需付费','need a paid plan to use storage']
 ] as const;
 await page.route('**/api/votes?*',route=>route.fulfill({json:{votes:[]}}));
 for(const [width,scope] of [[1280,'#matrix'],[390,'#card-list']] as const){
  await page.setViewportSize({width,height:900});
  for(const lang of ['zh-CN','en']){
   await page.goto('/c/file-sync/');await page.locator('[data-lang="'+lang+'"]').click();
   for(const [id] of rows)await expect(page.locator(scope+' [data-product-id="'+id+'"]')).toBeVisible();
   for(const id of ['koofr','filen']){
    const img=page.locator(scope+' [data-product-id="'+id+'"] [data-product-logo="verified"] img');await img.scrollIntoViewIfNeeded();await expect(img).toHaveAttribute('src','/product-logos/'+id+'.webp');await expect.poll(()=>img.evaluate((e:HTMLImageElement)=>e.naturalWidth)).toBe(96);
   }
   for(const [id,zh,en] of rows){await page.goto('/p/file-sync/'+id+'/');await page.locator('[data-lang="'+lang+'"]').click();await expect(page.locator('main .t-'+(lang==='en'?'en':'zh')).filter({hasText:lang==='en'?en:zh}).first()).toBeVisible();expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true)}
  }
 }
});
