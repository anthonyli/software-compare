import {test,expect} from '@playwright/test';
test('audio routing renders product and licensing distinctions with three exact product logos',async({page})=>{
 const slug='system-audio-routing';
 for(const width of [1280,390]){
  await page.setViewportSize({width,height:900});
  for(const lang of ['zh-CN','en']){
   await page.goto('/c/'+slug+'/');await page.locator('[data-lang="'+lang+'"]').click();
   await expect(page.locator('[data-system-audio-routing-notes]')).toContainText(lang==='en'?'not standalone recording':'不等于自身录音',{useInnerText:true});
   const list=page.locator(width===1280?'#matrix':'#card-list');
   for(const id of ['blackhole-audio','rogue-amoeba-loopback','rogue-amoeba-soundsource','vb-cable','voicemeeter','pipewire','jack2'])await expect(list.locator('[data-product-id="'+id+'"]')).toBeVisible();
   for(const id of ['rogue-amoeba-loopback','rogue-amoeba-soundsource','pipewire'])await expect(list.locator('[data-product-id="'+id+'"] [data-product-logo="verified"] img')).toBeVisible();
   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
   for(const [id,zh,en] of [['blackhole-audio','非 GPLv3 项目集成需许可','requires separate licensing for non-GPLv3 integration'],['rogue-amoeba-loopback','20 分钟后加噪声','adds noise after 20 minutes'],['rogue-amoeba-soundsource','每次启动 20 分钟后处理音频降质','degrades processed audio after 20 minutes per launch'],['vb-cable','A+B/C+D 为捐赠后下载','A+B/C+D require donation for download'],['voicemeeter','Potato 为激活码 Donationware','Potato requires an activation code'],['pipewire','正式发布时间未核','exact publication time unverified'],['jack2','正式发行较旧','stable release is older']]){
    await page.goto('/p/'+slug+'/'+id+'/');await page.locator('[data-lang="'+lang+'"]').click();
    await expect(page.locator(lang==='en'?'.t-en':'.t-zh').filter({hasText:lang==='en'?en:zh}).first()).toBeVisible();
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
   }
  }
 }
 await page.goto('/categories/'+slug+'.svg');await expect(page.locator('svg')).toBeVisible();
});
