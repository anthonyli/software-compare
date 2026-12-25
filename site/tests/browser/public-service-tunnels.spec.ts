import {test,expect} from '@playwright/test';
test('public service publishing category and bilingual pricing and access boundaries',async({page})=>{
 const rows=[
 ['cloudflare-tunnel','200 个同时进行请求','200 in-flight requests'],
 ['ngrok','TCP 需绑卡验证','verified card for TCP'],
 ['tailscale-funnel','任何持链接者可访问','anyone with URL can access'],
 ['frp','默认不验证服务端证书','does not verify the server certificate by default'],
 ['zrok','低层 TCP/UDP 仅私有模式','low-level TCP/UDP private-only']
 ] as const;
 await page.route('**/api/votes?*',route=>route.fulfill({json:{votes:[]}}));
 for(const [width,scope] of [[1280,'#matrix'],[390,'#card-list']] as const){
  await page.setViewportSize({width,height:900});
  for(const lang of ['zh-CN','en']){
   await page.goto('/c/public-service-tunnels/');await page.locator('[data-lang="'+lang+'"]').click();
   for(const [id] of rows)await expect(page.locator(scope+' [data-product-id="'+id+'"]')).toBeVisible();
   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
   for(const [id,zh,en] of rows){await page.goto('/p/public-service-tunnels/'+id+'/');await page.locator('[data-lang="'+lang+'"]').click();await expect(page.locator('main .t-'+(lang==='en'?'en':'zh')).filter({hasText:lang==='en'?en:zh}).first()).toBeVisible();expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true)}
  }
 }
});
