import {test,expect} from '@playwright/test';
test('Kubernetes GitOps category with bilingual deployment boundaries',async({page},testInfo)=>{
 for(const width of [1280,390]){
  await page.setViewportSize({width,height:900});
  for(const lang of ['zh-CN','en']){
   await page.goto('/c/kubernetes-gitops/');
   await page.locator('[data-lang="'+lang+'"]').click();
   const list=page.locator(width===1280?'#matrix':'#card-list');
   for(const id of ['argo-cd','flux-cd','rancher-fleet','kluctl'])await expect(list.locator('[data-product-id="'+id+'"]')).toBeVisible();
   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
   for(const [id,zh,en] of [
    ['argo-cd','启用自动同步的应用不可直接 rollback','disallow direct rollback for auto-sync enabled applications'],
    ['flux-cd','Flux 核心没有自己的 Web UI','Flux core provides no Web UI'],
    ['rancher-fleet','漂移纠正需启用 correctDrift','Drift correction requires correctDrift'],
    ['kluctl','设置 deployInterval 才会周期性重新部署未变化的目标','set deployInterval to periodically re-deploy unchanged targets']
   ]){
    await page.goto('/p/kubernetes-gitops/'+id+'/');
    await page.locator('[data-lang="'+lang+'"]').click();
    await expect(page.locator(lang==='en'?'.t-en':'.t-zh').filter({hasText:lang==='en'?en:zh}).first()).toBeVisible();
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
   }
  }
 }
 await page.goto('/categories/kubernetes-gitops.svg');await expect(page.locator('svg')).toBeVisible();
 await testInfo.attach('kubernetes-gitops-cover',{body:await page.screenshot(),contentType:'image/png'});
});
