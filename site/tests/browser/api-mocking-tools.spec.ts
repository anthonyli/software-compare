import {test,expect} from '@playwright/test';
test('API mock tools category, bilingual details and cover are visible',async({page},testInfo)=>{
 for(const width of [1280,390]){
  await page.setViewportSize({width,height:900});
  for(const lang of ['zh-CN','en']){
   await page.goto('/c/api-mocking-tools/');
   await page.locator('[data-lang="'+lang+'"]').click();
   const list=page.locator(width===1280?'#matrix':'#card-list');
   for(const id of ['mockoon','wiremock','stoplight-prism','msw']) await expect(list.locator('[data-product-id="'+id+'"]')).toBeVisible();
   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
   for(const [id,zh,en] of [
    ['mockoon','€600/年未税','EUR 600/year before tax'],
    ['wiremock','1,000 请求/月及 10 请求/秒','1,000 requests/month and 10 requests/second'],
    ['stoplight-prism','Node.js ≥24.18.0','Node.js >=24.18.0'],
    ['msw','不建立独立 HTTP 监听服务','without opening an independent HTTP listener']
   ]){
    await page.goto('/p/api-mocking-tools/'+id+'/');
    await page.locator('[data-lang="'+lang+'"]').click();
    await expect(page.locator(lang==='en'?'.t-en':'.t-zh').filter({hasText:lang==='en'?en:zh}).first()).toBeVisible();
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
   }
  }
 }
 await page.goto('/categories/api-mocking-tools.svg');
 await expect(page.locator('svg')).toBeVisible();
 await testInfo.attach('api-mocking-tools-cover',{body:await page.screenshot(),contentType:'image/png'});
});
