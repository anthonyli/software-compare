import {test,expect} from '@playwright/test';
test('log management preserves bilingual license and cost boundaries',async({page},testInfo)=>{
 for(const width of [1280,390]){
  await page.setViewportSize({width,height:900});
  for(const lang of ['zh-CN','en']){
   await page.goto('/c/log-management/');
   await page.locator('[data-lang="'+lang+'"]').click();
   const list=page.locator(width===1280?'#matrix':'#card-list');
   for(const id of ['grafana-loki','openobserve','signoz','graylog','axiom'])await expect(list.locator('[data-product-id="'+id+'"]')).toBeVisible();
   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
   for(const [id,zh,en] of [
    ['grafana-loki','无内置应用层用户鉴权','no built-in application-level user authentication'],
    ['openobserve','要求保留遥测','requires telemetry'],
    ['signoz','不是基础费再加所有摄入','not a fee plus all ingestion'],
    ['graylog','源码可见不等于 OSI 开源','not OSI open source'],
    ['axiom','查询计算每月 10 GB-hours','10 GB-hours query per month']
   ]){
    await page.goto('/p/log-management/'+id+'/');
    await page.locator('[data-lang="'+lang+'"]').click();
    await expect(page.locator(lang==='en'?'.t-en':'.t-zh').filter({hasText:lang==='en'?en:zh}).first()).toBeVisible();
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
   }
  }
 }
 await page.goto('/categories/log-management.svg');await expect(page.locator('svg')).toBeVisible();
 await testInfo.attach('log-management-cover',{body:await page.screenshot(),contentType:'image/png'});
});
