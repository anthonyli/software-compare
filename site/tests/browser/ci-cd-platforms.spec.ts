import {test,expect} from '@playwright/test';
test('CI/CD category and bilingual licensing and compute pricing',async({page},testInfo)=>{
 for(const width of [1280,390]){
  await page.setViewportSize({width,height:900});
  for(const lang of ['zh-CN','en']){
   await page.goto('/c/ci-cd-platforms/');
   await page.locator('[data-lang="'+lang+'"]').click();
   const list=page.locator(width===1280?'#matrix':'#card-list');
   for(const id of ['github-actions','gitlab-ci-cd','jenkins','woodpecker-ci'])await expect(list.locator('[data-product-id="'+id+'"]')).toBeVisible();
   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
   for(const [id,zh,en] of [
    ['github-actions','与云端 sandbox 的计算和内存共享','shared with cloud sandbox compute and memory'],
    ['gitlab-ci-cd','需信用卡或借记卡进行 $1 授权验证','requires a credit/debit card with a $1 authorization check'],
    ['jenkins','Java 运行环境为 21 或 25','Java runtimes require 21 or 25'],
    ['woodpecker-ci','独立工作流间需要外部存储插件传递产物','external storage plugins pass artifacts across independent workflows']
   ]){
    await page.goto('/p/ci-cd-platforms/'+id+'/');
    await page.locator('[data-lang="'+lang+'"]').click();
    await expect(page.locator(lang==='en'?'.t-en':'.t-zh').filter({hasText:lang==='en'?en:zh}).first()).toBeVisible();
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
   }
  }
 }
 await page.goto('/categories/ci-cd-platforms.svg');await expect(page.locator('svg')).toBeVisible();
 await testInfo.attach('ci-cd-platforms-cover',{body:await page.screenshot(),contentType:'image/png'});
});
