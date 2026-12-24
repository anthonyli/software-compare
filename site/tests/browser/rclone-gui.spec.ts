import {test,expect} from '@playwright/test';
test('rclone and Cloudflare R2 details communicate local Web GUI and separate cloud charges bilingually',async({page})=>{
 for(const width of [1280,390]){
  await page.setViewportSize({width,height:900});
  for(const [url,zh,en] of [
   ['/p/file-sync/rclone/','1.76.0 内嵌官方 Web GUI','1.76.0 embeds the official web GUI'],
   ['/p/object-storage/cloudflare-r2/','免费客户端不免除 R2 存储和请求费用','free client does not waive R2 storage or request charges'],
  ]){
   await page.goto(url);
   for(const lang of ['zh-CN','en']){
    await page.locator('[data-lang="'+lang+'"]').click();
    const visible=page.locator(lang==='en'?'.t-en':'.t-zh').filter({hasText: lang==='en'?en:zh});
    await expect(visible.first()).toBeVisible();
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
   }
  }
 }
});
