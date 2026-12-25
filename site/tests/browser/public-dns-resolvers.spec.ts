import {test,expect} from '@playwright/test';
test('Public DNS provides bilingual quota and protocol boundaries on both layouts',async({page})=>{
 for(const width of [1280,390]){
  await page.setViewportSize({width,height:900});
  for(const lang of ['zh-CN','en']){
   await page.goto('/c/public-dns-resolvers/');await page.locator('[data-lang="'+lang+'"]').click();
   const list=page.locator(width===1280?'#matrix':'#card-list');
   for(const id of ['cloudflare-public-dns','google-public-dns','quad9-public-dns','nextdns','adguard-public-dns','tencent-dnspod-public-dns','alibaba-public-dns'])await expect(list.locator('[data-product-id="'+id+'"]')).toBeVisible();
   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
   for(const [id,zh,en] of [
    ['quad9-public-dns','2026-06-15 起所有端点均做 DNSSEC','From June 15, 2026 every endpoint validates DNSSEC'],
    ['nextdns','继续解析但停止过滤，不自动计费','resolution continues without filtering, not automatically billed'],
    ['adguard-public-dns','30 万请求/月、5 设备、2 服务器、100 规则','300k requests/month, 5 devices, 2 servers, 100 rules'],
    ['tencent-dnspod-public-dns','单域名限制 20 QPS，无 SLA','Free per-domain 20 QPS, no SLA'],
    ['alibaba-public-dns','若全加密实际 200 万次/月','effectively 2M/month if all encrypted']
   ]){
    await page.goto('/p/public-dns-resolvers/'+id+'/');await page.locator('[data-lang="'+lang+'"]').click();
    await expect(page.locator('main').getByText(lang==='en'?en:zh,{exact:false}).first()).toBeVisible();
   }
  }
 }
});
