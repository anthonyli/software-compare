import {test,expect} from '@playwright/test';
test('Authoritative DNS shows bilingual pricing, security and delegation constraints on both layouts',async({page})=>{
 for(const width of [1280,390]){
  await page.setViewportSize({width,height:900});
  for(const lang of ['zh-CN','en']){
   await page.goto('/c/authoritative-dns-hosting/');await page.locator('[data-lang="'+lang+'"]').click();
   const list=page.locator(width===1280?'#matrix':'#card-list');
   for(const id of ['cloudflare-authoritative-dns','amazon-route-53','google-cloud-dns','azure-authoritative-dns','tencent-dnspod-authoritative','aliyun-authoritative-dns','cloudns'])await expect(list.locator('[data-product-id="'+id+'"]')).toBeVisible();
   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
   for(const [id,zh,en] of [
    ['cloudflare-authoritative-dns','新建免费区每区 200 条记录','allow 200 records per zone'],
    ['amazon-route-53','公网查询仍计费','public queries still billed'],
    ['google-cloud-dns','有 ALIAS 的区域不能启用 DNSSEC','zones with ALIAS cannot enable DNSSEC'],
    ['azure-authoritative-dns','默认 Azure 递归解析器不做 DNSSEC 验证','default Azure recursive resolver does not validate DNSSEC'],
    ['tencent-dnspod-authoritative','新购优惠不等于续费价','New purchase offers do not establish renewal price'],
    ['aliyun-authoritative-dns','企业旗舰 base ¥568，防御必选','Enterprise Flagship base CNY568 with mandatory defense'],
    ['cloudns','无查询超过 30 天的区域可被删除','zones without queries for over 30 days may be deleted']
   ]){
    await page.goto('/p/authoritative-dns-hosting/'+id+'/');await page.locator('[data-lang="'+lang+'"]').click();
    await expect(page.locator('main').getByText(lang==='en'?en:zh,{exact:false}).first()).toBeVisible();
   }
  }
 }
});
