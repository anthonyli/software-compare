import {test,expect} from '@playwright/test';
test('service discovery and configuration category renders bilingual boundaries',async({page})=>{
 for(const width of [1280,390]){
  await page.setViewportSize({width,height:900});
  await page.goto('/c/service-discovery-config/');
  const list=page.locator(width===1280?'#matrix':'#card-list');
  for(const lang of ['zh-CN','en']){
   await page.locator('[data-lang="'+lang+'"]').click();
   for(const id of ['nacos','consul','etcd','apache-zookeeper','netflix-eureka','apollo-config'])await expect(list.locator('[data-product-id="'+id+'"]')).toBeVisible();
   await expect(page.locator('[data-service-discovery-config-notes] a[href="/c/api-gateways/"]')).toBeVisible();
   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  }
 }
 for(const [id,zh,en] of [['nacos','AI Registry','AI Registry'],['consul','2025-11-12','2025-11-12'],['etcd','不是主动服务健康探针','not an active service health probe'],['apache-zookeeper','stable 3.9.7','stable 3.9.7'],['netflix-eureka','自我保护可能保留已失效实例','self-preservation can retain dead instances'],['apollo-config','业务实例注册发现不同','differs from business instance registration']]){
  await page.goto('/p/service-discovery-config/'+id+'/');
  for(const lang of ['zh-CN','en']){
   await page.locator('[data-lang="'+lang+'"]').click();
   await expect(page.locator(lang==='en'?'.t-en':'.t-zh').filter({hasText:lang==='en'?en:zh}).first()).toBeVisible();
   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  }
 }
});
