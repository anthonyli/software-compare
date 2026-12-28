import {test,expect} from '@playwright/test';
test('System voice dictation displays platform limits and local versus cloud boundaries',async({page})=>{
 for(const width of [1280,390]){
  await page.setViewportSize({width,height:900});
  for(const lang of ['zh-CN','en']){
   await page.goto('/c/system-voice-dictation/');await page.locator('[data-lang="'+lang+'"]').click();
   await expect(page.locator('[data-system-voice-dictation-notes]')).toContainText(lang==='en'?'Local recognition does not imply local editing':'本地识别不等于本地润色',{useInnerText:true});
   const list=page.locator(width===1280?'#matrix':'#card-list');
   for(const id of ['wispr-flow','superwhisper','aqua-voice','voiceink','handy','typewhisper'])await expect(list.locator('[data-product-id="'+id+'"]')).toBeVisible();
   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
   for(const [id,zh,en] of [['wispr-flow','硬上限 5,000 词','2,000/5,000 words'],['superwhisper','非每月补充','not monthly'],['aqua-voice','无离线识别','without offline recognition'],['voiceink','不含在 Mac 许可证内','not covered by the Mac license'],['handy','关闭云后处理','disable cloud cleanup'],['typewhisper','内部商业工作','internal commercial work']]){
    await page.goto('/p/system-voice-dictation/'+id+'/');await page.locator('[data-lang="'+lang+'"]').click();
    await expect(page.locator(lang==='en'?'.t-en':'.t-zh').filter({hasText:lang==='en'?en:zh}).first()).toBeVisible();
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
   }
  }
 }
 await page.goto('/categories/system-voice-dictation.svg');await expect(page.locator('svg')).toBeVisible();
});
