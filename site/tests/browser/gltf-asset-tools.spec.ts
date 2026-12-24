import {test,expect} from '@playwright/test';
test('glTF optimization and validation category renders bilingual boundaries in desktop/mobile',async({page},testInfo)=>{
 for(const width of [1280,390]){
  await page.setViewportSize({width,height:900});
  for(const lang of ['zh-CN','en']){
   await page.goto('/c/gltf-asset-tools/');
   await page.locator('[data-lang="'+lang+'"]').click();
   const list=page.locator(width===1280?'#matrix':'#card-list');
   for(const id of ['gltf-transform','gltfpack','gltf-pipeline','gltf-validator']) await expect(list.locator('[data-product-id="'+id+'"]')).toBeVisible();
   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
   for(const [id,zh,en] of [
    ['gltf-transform','KTX-Software 4.4.0+','KTX-Software 4.4.0+'],
    ['gltfpack','未知扩展节点会被丢弃','unknown extension nodes are discarded'],
    ['gltf-pipeline','绝对路径可能被允许','absolute paths may be permitted'],
    ['gltf-validator','无服务端处理','without server-side processing']
   ]){
    await page.goto('/p/gltf-asset-tools/'+id+'/');
    await page.locator('[data-lang="'+lang+'"]').click();
    await expect(page.locator(lang==='en'?'.t-en':'.t-zh').filter({hasText:lang==='en'?en:zh}).first()).toBeVisible();
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
   }
  }
 }
 await page.goto('/categories/gltf-asset-tools.svg');
 await expect(page.locator('svg')).toBeVisible();
 await testInfo.attach('gltf-asset-tools-cover',{body:await page.screenshot(),contentType:'image/png'});
});
