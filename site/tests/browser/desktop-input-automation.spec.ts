import {test,expect} from '@playwright/test';
test('desktop input automation distinguishes paid and local input controls, visibly bilingual',async({page})=>{
 const slug='desktop-input-automation';
 for(const width of [1280,390]){
  await page.setViewportSize({width,height:900});
  for(const lang of ['zh-CN','en']){
   await page.goto('/c/'+slug+'/');await page.locator('[data-lang="'+lang+'"]').click();
   await expect(page.locator('[data-desktop-input-automation-notes]')).toContainText(lang==='en'?'owned or authorized devices':'自己拥有或获授权的设备',{useInnerText:true});
   const list=page.locator(width===1280?'#matrix':'#card-list');
   for(const id of ['karabiner-elements','bettertouchtool','keyboard-maestro','hammerspoon-2','autohotkey-v2','kanata'])await expect(list.locator('[data-product-id="'+id+'"]')).toBeVisible();
   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
   for(const [id,zh,en] of [['karabiner-elements','虚拟输入驱动','virtual input driver'],['bettertouchtool','45 天全功能试用','full-featured 45-day trial'],['keyboard-maestro','最多 5 台','up to five Macs'],['hammerspoon-2','macOS 27+','macOS 27+'],['autohotkey-v2','Windows 11','Windows 11'],['kanata','Karabiner 虚拟输入驱动','Karabiner virtual input driver']]){
    await page.goto('/p/'+slug+'/'+id+'/');await page.locator('[data-lang="'+lang+'"]').click();
    await expect(page.locator(lang==='en'?'.t-en':'.t-zh').filter({hasText:lang==='en'?en:zh}).first()).toBeVisible();
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
   }
  }
 }
 await page.goto('/categories/'+slug+'.svg');await expect(page.locator('svg')).toBeVisible();
});
