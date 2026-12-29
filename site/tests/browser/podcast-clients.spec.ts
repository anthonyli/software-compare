import {test,expect} from '@playwright/test';
test('Podcast clients show accurate bilingual scopes and exact press icon',async({page})=>{
 for(const width of [1280,390]){
  await page.setViewportSize({width,height:900});
  for(const lang of ['zh-CN','en']){
   await page.goto('/c/podcast-clients/');await page.locator('[data-lang="'+lang+'"]').click();
   const list=page.locator(width===1280?'#matrix':'#card-list');
   for(const id of ['antennapod','pocket-casts','overcast','apple-podcasts','snipd'])await expect(list.locator('[data-product-id="'+id+'"]')).toBeVisible();
   const logo=list.locator('[data-product-id="antennapod"] [data-product-logo="verified"] img');
   await expect(logo).toHaveAttribute('src','/product-logos/antennapod.webp');
   await expect.poll(()=>logo.evaluate((img: HTMLImageElement)=>img.complete && img.naturalWidth===96)).toBe(true);
   await expect(list.locator('[data-product-id="pocket-casts"] [data-product-logo="verified"] img')).toHaveAttribute('src','/product-logos/pocket-casts.png');
   for(const id of ['overcast','apple-podcasts','snipd'])await expect(list.locator('[data-product-id="'+id+'"] [data-product-logo="placeholder"] svg.product-logo-mark')).toBeVisible();
   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
   for(const [id,zh,en] of [
    ['antennapod','不自带 AI 语音转录','not built-in AI speech transcription'],
    ['pocket-casts','公共只读 MCP 不需账户、Plus 或 Patron','Public read-only MCP needs no account, Plus or Patron'],
    ['overcast','服务端仍存储节目、收听状态','server still stores subscriptions, listening state'],
    ['apple-podcasts','中国大陆支持免费音频播客','Mainland China supports free audio podcasts'],
    ['snipd','独立月 credits，不等于应用 900 分钟','separate monthly credits, not the app 900 minutes']
   ]){
    await page.goto('/p/podcast-clients/'+id+'/');await page.locator('[data-lang="'+lang+'"]').click();
    await expect(page.locator('main').getByText(lang==='en'?en:zh,{exact:false}).first()).toBeVisible();
    if(id==='antennapod')await expect(page.locator('img[src="/product-logos/antennapod.webp"]').first()).toBeVisible();
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
   }
  }
 }
});
