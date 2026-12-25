import {test,expect} from '@playwright/test';
test('Self-hosted DNS displays bilingual recursion and privacy boundaries on both layouts',async({page})=>{
 for(const width of [1280,390]){
  await page.setViewportSize({width,height:900});
  for(const lang of ['zh-CN','en']){
   await page.goto('/c/self-hosted-dns/');await page.locator('[data-lang="'+lang+'"]').click();
   const list=page.locator(width===1280?'#matrix':'#card-list');
   for(const id of ['pi-hole','adguard-home','blocky-dns','technitium-dns-server','unbound-dns'])await expect(list.locator('[data-product-id="'+id+'"]')).toBeVisible();
   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
   for(const [id,zh,en] of [
    ['pi-hole','独立递归需额外 Unbound','add Unbound for independent recursion'],
    ['adguard-home','并非本地独立密码学验证的证据','not evidence of independent local cryptographic validation'],
    ['blocky-dns','dnstap 导出完整查询/响应与客户端标识','dnstap exports full queries/responses and client identifiers'],
    ['technitium-dns-server','不应暴露开放递归解析器','do not expose an open resolver'],
    ['unbound-dns','DoH 需要 HTTP/2 支持','DoH requires HTTP/2 support']
   ]){
    await page.goto('/p/self-hosted-dns/'+id+'/');await page.locator('[data-lang="'+lang+'"]').click();
    await expect(page.locator('main').getByText(lang==='en'?en:zh,{exact:false}).first()).toBeVisible();
   }
  }
 }
});
