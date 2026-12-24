import {test,expect} from '@playwright/test';
test('agent tracing tools category and license boundaries work in both languages and layouts',async({page},testInfo)=>{
 for(const width of [1280,390]){
  await page.setViewportSize({width,height:900});
  for(const lang of ['zh-CN','en']){
   await page.goto('/c/ai-agent-observability/');
   await page.locator('[data-lang="'+lang+'"]').click();
   const list=page.locator(width===1280?'#matrix':'#card-list');
   for(const id of ['mlflow','langfuse','arize-phoenix','openllmetry']) await expect(list.locator('[data-product-id="'+id+'"]')).toBeVisible();
   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
   for(const [id,zh,en] of [
    ['mlflow','MLFLOW_DISABLE_TELEMETRY','MLFLOW_DISABLE_TELEMETRY'],
    ['langfuse','不等于到期删除','Access is not deletion'],
    ['arize-phoenix','禁止向第三方提供包含实质功能的托管服务','no hosted service offering substantial functionality to third parties'],
    ['openllmetry','TRACELOOP_TRACE_CONTENT=false','TRACELOOP_TRACE_CONTENT=false']
   ]){
    await page.goto('/p/ai-agent-observability/'+id+'/');
    await page.locator('[data-lang="'+lang+'"]').click();
    await expect(page.locator(lang==='en'?'.t-en':'.t-zh').filter({hasText:lang==='en'?en:zh}).first()).toBeVisible();
    if(id==='langfuse'||id==='arize-phoenix')await expect(page.locator('body')).toContainText(lang==='en'?'Partially open source':'部分开源',{useInnerText:true});
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
   }
  }
 }
 await page.goto('/categories/ai-agent-observability.svg');
 await expect(page.locator('svg')).toBeVisible();
 await testInfo.attach('ai-agent-observability-cover',{body:await page.screenshot(),contentType:'image/png'});
});
