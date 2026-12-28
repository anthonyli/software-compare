import {test,expect} from '@playwright/test';
test('Network speed tools display endpoint, transport and public data boundaries in both languages',async({page})=>{
 for(const width of [1280,390]){
  await page.setViewportSize({width,height:900});
  for(const lang of ['zh-CN','en']){
   await page.goto('/c/network-speed-testing/');await page.locator('[data-lang="'+lang+'"]').click();
   await expect(page.locator('[data-network-speed-notes]')).toContainText(lang==='en'?'HTTP request failure is not UDP packet loss':'HTTP 请求失败率不是 UDP 丢包率',{useInnerText:true});
   const list=page.locator(width===1280?'#matrix':'#card-list');
   for(const id of ['iperf3','librespeed','openspeedtest','ookla-speedtest','fast-com','cloudflare-speed-test','m-lab-ndt'])await expect(list.locator('[data-product-id="'+id+'"]')).toBeVisible();
   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
   for(const [id,zh,en] of [['iperf3','Windows 社区构建并非官方支持','community Windows builds are not officially supported'],['librespeed','失败率不是 UDP 丢包率','failure rate is not UDP packet loss'],['openspeedtest','hosted.html 需要联网','hosted.html requires internet'],['ookla-speedtest','永久去广告内购 $0.99','permanent ad removal costs $0.99'],['fast-com','不支持第三方服务认证或企业用途','not supported for third-party service certification or enterprise usage'],['cloudflare-speed-test','需自备 TURN','requires your own TURN'],['m-lab-ndt','公开测试结果包含 ISP 分配的 IP 地址','publishes test results including the IP address assigned by the ISP']]){
    await page.goto('/p/network-speed-testing/'+id+'/');await page.locator('[data-lang="'+lang+'"]').click();
    await expect(page.locator(lang==='en'?'.t-en':'.t-zh').filter({hasText:lang==='en'?en:zh}).first()).toBeVisible();
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
   }
  }
 }
 await page.goto('/categories/network-speed-testing.svg');await expect(page.locator('svg')).toBeVisible();
});
