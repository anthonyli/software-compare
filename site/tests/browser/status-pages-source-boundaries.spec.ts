import {test,expect} from '@playwright/test';
test('five additions show distinct status communication, monitoring, and license boundaries',async({page})=>{
 const rows=[
 ['atlassian-statuspage','Statuspage 本身不主动监测网站或服务器','Statuspage itself does not actively monitor websites or servers'],
 ['instatus','15 项监控、2 分钟检查','15 monitors, 2-minute checks'],
 ['cachet','禁止将软件或修改版作为独立产品再分发','prohibiting standalone redistribution'],
 ['cstate','v7-r1 为预发布','v7-r1 is prerelease'],
 ['upptime','短于 15 分钟事故默认删除','Incidents under 15 minutes are deleted by default']
 ] as const;
 await page.route('**/api/votes?*',route=>route.fulfill({json:{votes:[]}}));
 for(const [width,scope] of [[1280,'#matrix'],[390,'#card-list']] as const){
  await page.setViewportSize({width,height:900});
  for(const lang of ['zh-CN','en']){
   await page.goto('/c/uptime-monitoring/');await page.locator('[data-lang="'+lang+'"]').click();
   for(const [id] of rows)await expect(page.locator(scope+' [data-product-id="'+id+'"]')).toBeVisible();
   const img=page.locator(scope+' [data-product-id="atlassian-statuspage"] [data-product-logo="verified"] img');await img.scrollIntoViewIfNeeded();
   await expect(img).toHaveAttribute('src','/product-logos/atlassian-statuspage.webp');
   await expect.poll(()=>img.evaluate((e:HTMLImageElement)=>e.naturalWidth)).toBe(96);
   for(const [id,zh,en] of rows){
    await page.goto('/p/uptime-monitoring/'+id+'/');await page.locator('[data-lang="'+lang+'"]').click();
    await expect(page.locator('main .t-'+(lang==='en'?'en':'zh')).filter({hasText:lang==='en'?en:zh}).first()).toBeVisible();
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
   }
  }
 }
});
