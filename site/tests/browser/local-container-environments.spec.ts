import {test,expect} from '@playwright/test';
test('local container category shows bilingual license/runtime boundaries and cover',async({page},testInfo)=>{
 for(const width of [1280,390]){
  await page.setViewportSize({width,height:900});
  for(const lang of ['zh-CN','en']){
   await page.goto('/c/local-container-environments/');
   await page.locator('[data-lang="'+lang+'"]').click();
   const list=page.locator(width===1280?'#matrix':'#card-list');
   for(const id of ['docker-desktop','podman-desktop','rancher-desktop','orbstack','colima']) await expect(list.locator('[data-product-id="'+id+'"]')).toBeVisible();
   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
   for(const [id,zh,en] of [
    ['docker-desktop','同时少于 250 名员工且年收入低于 US$10M','both fewer than 250 employees and under US$10M'],
    ['podman-desktop','Kind/Minikube 本地集群需要扩展','Local Kind/Minikube needs extensions'],
    ['rancher-desktop','切换后旧运行时的工作负载与镜像不在新运行时可用','Workloads and images from the previous runtime are unavailable'],
    ['orbstack','每个许可同一主要用户最多 5 台设备','One license permits up to five devices'],
    ['colima','Docker 客户端及 Compose 插件需另装','Install Docker client and Compose plugin separately']
   ]){
    await page.goto('/p/local-container-environments/'+id+'/');
    await page.locator('[data-lang="'+lang+'"]').click();
    await expect(page.locator(lang==='en'?'.t-en':'.t-zh').filter({hasText:lang==='en'?en:zh}).first()).toBeVisible();
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
   }
  }
 }
 await page.goto('/categories/local-container-environments.svg');await expect(page.locator('svg')).toBeVisible();
 await testInfo.attach('local-container-environments-cover',{body:await page.screenshot(),contentType:'image/png'});
});
