import {test,expect} from '@playwright/test';
test('Kubernetes clients category and bilingual license boundaries',async({page},testInfo)=>{
 for(const width of [1280,390]){
  await page.setViewportSize({width,height:900});
  for(const lang of ['zh-CN','en']){
   await page.goto('/c/kubernetes-clients/');
   await page.locator('[data-lang="'+lang+'"]').click();
   const list=page.locator(width===1280?'#matrix':'#card-list');
   for(const id of ['k9s','headlamp','freelens','lens-k8s-ide','aptakube'])await expect(list.locator('[data-product-id="'+id+'"]')).toBeVisible();
   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
   for(const [id,zh,en] of [
    ['k9s','多上下文选择不代表所有集群','context selection is not fleet-wide live aggregation'],
    ['headlamp','OpenTelemetry 跟踪与 Prometheus 指标默认关闭','OpenTelemetry tracing and Prometheus metrics are off by default'],
    ['freelens','不是商业 Lens Personal 或 Pro','not commercial Lens Personal or Pro'],
    ['lens-k8s-ide','Enterprise 独有离线许可激活','Enterprise adds offline activation'],
    ['aptakube','最少 3 席位即 US$177/年或 US$21/月','minimum three seats so US$177/year or US$21/month']
   ]){
    await page.goto('/p/kubernetes-clients/'+id+'/');
    await page.locator('[data-lang="'+lang+'"]').click();
    await expect(page.locator(lang==='en'?'.t-en':'.t-zh').filter({hasText:lang==='en'?en:zh}).first()).toBeVisible();
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
   }
  }
 }
 await page.goto('/categories/kubernetes-clients.svg');await expect(page.locator('svg')).toBeVisible();
 await testInfo.attach('kubernetes-clients-cover',{body:await page.screenshot(),contentType:'image/png'});
});
