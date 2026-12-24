import {test,expect} from '@playwright/test';
test('feature flags preserve bilingual license and pricing boundaries',async({page},testInfo)=>{
 for(const width of [1280,390]){
  await page.setViewportSize({width,height:900});
  for(const lang of ['zh-CN','en']){
   await page.goto('/c/feature-flag-platforms/');
   await page.locator('[data-lang="'+lang+'"]').click();
   const list=page.locator(width===1280?'#matrix':'#card-list');
   for(const id of ['launchdarkly','unleash','flagsmith','growthbook','flipt','configcat'])await expect(list.locator('[data-product-id="'+id+'"]')).toBeVisible();
   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
   for(const [id,zh,en] of [
    ['launchdarkly','5 服务连接、1,000 客户端 MAU','5 service connections, 1,000 client MAU'],
    ['unleash','官方 OSS Docker 镜像仍 Apache-2.0','official OSS Docker images remain Apache-2.0'],
    ['flagsmith','不把额度视为完整免费实验权限','allowance does not establish complete free experiment access'],
    ['growthbook','仓库 1M events/月','managed warehouse 1M events/month'],
    ['flipt','每个版本公开两周年','second anniversary of availability'],
    ['configcat','5M config JSON downloads','5M config JSON downloads']
   ]){
    await page.goto('/p/feature-flag-platforms/'+id+'/');
    await page.locator('[data-lang="'+lang+'"]').click();
    await expect(page.locator(lang==='en'?'.t-en':'.t-zh').filter({hasText:lang==='en'?en:zh}).first()).toBeVisible();
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
   }
  }
 }
 await page.goto('/categories/feature-flag-platforms.svg');await expect(page.locator('svg')).toBeVisible();
 await testInfo.attach('feature-flag-platforms-cover',{body:await page.screenshot(),contentType:'image/png'});
});
