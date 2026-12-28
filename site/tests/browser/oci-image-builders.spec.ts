import {test,expect} from '@playwright/test';
test('OCI image builders expose daemon, licensing and secret boundaries',async({page})=>{
 for(const width of [1280,390]){
  await page.setViewportSize({width,height:900});
  for(const lang of ['zh-CN','en']){
   await page.goto('/c/oci-image-builders/');
   await page.locator('[data-lang="'+lang+'"]').click();
   await expect(page.locator('[data-oci-image-builders-notes]')).toContainText(lang==='en'?'original Google Kaniko repository was archived':'Google 原 Kaniko 仓库 2025-06-03 已归档',{useInnerText:true});
   const list=page.locator(width===1280?'#matrix':'#card-list');
   for(const id of ['buildkit','buildah','jib','ko-build','buildpacks-pack','apko','kaniko-osscontainertools'])await expect(list.locator('[data-product-id="'+id+'"]')).toBeVisible();
   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
   for(const [id,zh,en] of [
    ['buildkit','Windows 容器支持仍属实验性','experimental Windows container support'],
    ['jib','CLI v0.14.0，版本独立','CLI v0.14.0 are independently versioned'],
    ['buildpacks-pack','仍需 Docker 兼容守护进程','needs a Docker-compatible daemon'],
    ['kaniko-osscontainertools','其他 RUN 可能读取','other RUN steps may recover them']
   ]){
    await page.goto('/p/oci-image-builders/'+id+'/');
    await page.locator('[data-lang="'+lang+'"]').click();
    await expect(page.locator(lang==='en'?'.t-en':'.t-zh').filter({hasText:lang==='en'?en:zh}).first()).toBeVisible();
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
   }
  }
 }
 await page.goto('/categories/oci-image-builders.svg');await expect(page.locator('svg')).toBeVisible();
});
