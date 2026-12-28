import {test,expect} from '@playwright/test';
test('Newsletter publishing, monetization and self-hosting limits stay visible in both languages',async({page})=>{
 for(const width of [1280,390]){
  await page.setViewportSize({width,height:900});
  for(const lang of ['zh-CN','en']){
   await page.goto('/c/newsletter-platforms/');await page.locator('[data-lang="'+lang+'"]').click();
   await expect(page.locator('[data-newsletter-notes]')).toContainText(lang==='en'?'free publishing does not imply free monetization':'免费发报不代表免费收款',{useInnerText:true});
   const list=page.locator(width===1280?'#matrix':'#card-list');
   for(const id of ['buttondown','beehiiv','kit-newsletter','mailerlite','substack','listmonk'])await expect(list.locator('[data-product-id="'+id+'"]')).toBeVisible();
   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
   for(const [id,zh,en] of [['buttondown','每天最多向整个名单发送一封','one full-list email per day'],['beehiiv','Free、Lite、Pro、Enterprise','Free, Lite, Pro and Enterprise'],['kit-newsletter','不含中国大陆','not mainland China'],['mailerlite','每发给 1 人算 1 封','One recipient email counts as one send'],['substack','10% 收入抽成','10% platform share'],['listmonk','非免费托管发送服务','not a free hosted sending service']]){
    await page.goto('/p/newsletter-platforms/'+id+'/');await page.locator('[data-lang="'+lang+'"]').click();
    await expect(page.locator(lang==='en'?'.t-en':'.t-zh').filter({hasText:lang==='en'?en:zh}).first()).toBeVisible();
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
   }
  }
 }
 await page.goto('/categories/newsletter-platforms.svg');await expect(page.locator('svg')).toBeVisible();
});
