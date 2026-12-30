import {test,expect} from '@playwright/test';
test('distributed tracing comparison, bilingual rows and collector boundary',async({page})=>{
 for(const width of [1280,390]){
  await page.setViewportSize({width,height:900});
  await page.goto('/c/distributed-tracing/');
  const list=page.locator(width===1280?'#matrix':'#card-list');
  for(const lang of ['zh-CN','en']){
   await page.locator('[data-lang="'+lang+'"]').click();
   for(const id of ['jaeger','grafana-tempo','zipkin','opentelemetry-collector','signoz','openobserve'])await expect(list.locator('[data-product-id="'+id+'"]')).toBeVisible();
   await expect(page.locator('[data-distributed-tracing-notes] a[href="/c/log-management/"]')).toBeVisible();
   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  }
 }
 for(const [id,zh,en] of [['jaeger','内存一体版只适合测试','In-memory all-in-one is for testing'],['grafana-tempo','不内置用户认证','no built-in user authentication'],['zipkin','额外 zipkin-otel','separate zipkin-otel'],['opentelemetry-collector','不是追踪数据查询后端','not a trace query backend']]){
  await page.goto('/p/distributed-tracing/'+id+'/');
  for(const lang of ['zh-CN','en']){
   await page.locator('[data-lang="'+lang+'"]').click();
   await expect(page.locator(lang==='en'?'.t-en':'.t-zh').filter({hasText:lang==='en'?en:zh}).first()).toBeVisible();
   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  }
 }
});
