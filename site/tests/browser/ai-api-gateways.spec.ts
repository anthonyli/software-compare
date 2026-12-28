import {test,expect} from '@playwright/test';
test('AI model gateways category renders bilingual privacy and plan boundaries',async({page},testInfo)=>{
 for(const width of [1280,390]){
  await page.setViewportSize({width,height:900});
  for(const lang of ['zh-CN','en']){
   await page.goto('/c/ai-api-gateways/');
   await page.locator('[data-lang="'+lang+'"]').click();
   const list=page.locator(width===1280?'#matrix':'#card-list');
   for(const id of ['litellm','new-api','portkey-gateway','bifrost-gateway','agent-router','cloudflare-ai-gateway']) await expect(list.locator('[data-product-id="'+id+'"]')).toBeVisible();
   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
   for(const [id,zh,en] of [
    ['litellm','5 人以内 SSO 免费','SSO is free up to five users'],
    ['new-api','原项目可见链接','a visible upstream project link'],
    ['portkey-gateway','请求与日志不同计量','Requests and logs are separate measures'],
    ['bifrost-gateway','仅共享 PostgreSQL 不支持多个 OSS 节点','sharing PostgreSQL alone does not synchronize live OSS nodes'],
    ['agent-router','同一项目','the renamed Envoy AI Gateway'],
    ['cloudflare-ai-gateway','0.5 GB/天、保留 7 天','0.5 GB/day, seven-day retention']
   ]){
    await page.goto('/p/ai-api-gateways/'+id+'/');
    await page.locator('[data-lang="'+lang+'"]').click();
    await expect(page.locator(lang==='en'?'.t-en':'.t-zh').filter({hasText:lang==='en'?en:zh}).first()).toBeVisible();
    if(id==='litellm')await expect(page.locator('body')).toContainText(lang==='en'?'Partially open source':'部分开源',{useInnerText:true});
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
   }
  }
 }
 await page.goto('/categories/ai-api-gateways.svg');
 await expect(page.locator('svg')).toBeVisible();
 await testInfo.attach('ai-api-gateways-cover',{body:await page.screenshot(),contentType:'image/png'});
});
