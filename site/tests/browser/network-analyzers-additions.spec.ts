import {test,expect} from '@playwright/test';
test('NetworkMiner and Arkime details retain edition and capture limits on desktop and mobile',async({page})=>{
 for(const width of [1280,390]){
  await page.setViewportSize({width,height:900});
  for(const [id,zh,en] of [
    ['networkminer','免费版支持 PCAP 与 ETL','Free edition supports PCAP and ETL'],
    ['arkime','原生 PCAPng 属于 7.x','native PCAPng belongs to 7.x'],
  ]){
   await page.goto('/p/network-packet-analyzers/'+id+'/');
   for(const lang of ['zh-CN','en']){
    await page.locator('[data-lang="'+lang+'"]').click();
    const visible=page.locator(lang==='en'?'.t-en':'.t-zh').filter({hasText:lang==='en'?en:zh});
    await expect(visible.first()).toBeVisible();
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
   }
  }
 }
});
