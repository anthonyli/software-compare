import {test,expect} from '@playwright/test';
test('OCI registries show bilingual security and mirroring boundaries',async({page},testInfo)=>{
 for(const width of [1280,390]){
  await page.setViewportSize({width,height:900});
  for(const lang of ['zh-CN','en']){
   await page.goto('/c/oci-container-registries/');
   await page.locator('[data-lang="'+lang+'"]').click();
   const list=page.locator(width===1280?'#matrix':'#card-list');
   for(const id of ['harbor','zot-registry','distribution-registry','project-quay'])await expect(list.locator('[data-product-id="'+id+'"]')).toBeVisible();
   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
   for(const [id,zh,en] of [
    ['harbor','缓存项目不允许直接推送镜像','Cache projects do not allow direct image pushes'],
    ['zot-registry','不等于默认拒绝未签名下载','verification status does not imply unsigned downloads are blocked by default'],
    ['distribution-registry','GC 应在只读或停服状态运行','run GC read-only or offline'],
    ['project-quay','目前不会被镜像同步','are not currently mirrored']
   ]){
    await page.goto('/p/oci-container-registries/'+id+'/');
    await page.locator('[data-lang="'+lang+'"]').click();
    await expect(page.locator(lang==='en'?'.t-en':'.t-zh').filter({hasText:lang==='en'?en:zh}).first()).toBeVisible();
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
   }
  }
 }
 await page.goto('/categories/oci-container-registries.svg');await expect(page.locator('svg')).toBeVisible();
 await testInfo.attach('oci-container-registries-cover',{body:await page.screenshot(),contentType:'image/png'});
});
