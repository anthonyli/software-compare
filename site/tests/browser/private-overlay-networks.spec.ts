import {test,expect} from '@playwright/test';
const rows=[['tailscale','空置席位也收费','including vacant seats'],['netbird','Community 可免费商用自建','Community free to self-host for businesses'],['headscale','单一 tailnet','one tailnet'],['zerotier','非营利组织使用需商业许可','nonprofit organizational use'],['nebula','网关至非客户端目标','gateway-to-non-client target'],['managed-nebula','非仅超过100','Not just hosts above 100'],['netmaker','原生 Desktop/Mobile 属付费许可','Native Desktop/Mobile paid'],['twingate','不是设备全网格','not a full device mesh']] as const;
test('private overlay network catalogue shows both languages and correct marks on desktop/mobile',async({page})=>{
 await page.route('**/api/votes?*',r=>r.fulfill({json:{votes:[]}}));
 for(const [width,scope] of [[1280,'#matrix'],[390,'#card-list']] as const) for(const lang of ['zh-CN','en']){
  await page.setViewportSize({width,height:900});await page.goto('/c/private-overlay-networks/');await page.locator('[data-lang="'+lang+'"]').click();await expect(page.locator('html')).toHaveAttribute('lang',lang);
  await expect(page.locator('[data-private-overlay-networks-notes] '+(lang==='zh-CN'?'.t-zh':'.t-en'))).toBeVisible();
  for(const [id] of rows){const row=page.locator(scope+' [data-product-id="'+id+'"]');await expect(row).toBeVisible();await expect(row.locator('[data-product-logo="'+(['tailscale','zerotier','netbird'].includes(id)?'verified':'placeholder')+'"]').first()).toBeVisible();}
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 }
});
for(const [id,zh,en] of rows)test('private overlay product boundaries in both languages: '+id,async({page})=>{
 await page.route('**/api/votes?*',r=>r.fulfill({json:{votes:[]}}));await page.goto('/p/private-overlay-networks/'+id+'/');
 for(const lang of ['zh-CN','en']){await page.locator('[data-lang="'+lang+'"]').click();await expect(page.locator('html')).toHaveAttribute('lang',lang);await expect(page.locator('main '+(lang==='zh-CN'?'.t-zh':'.t-en')+':visible').filter({hasText:lang==='zh-CN'?zh:en}).first()).toBeVisible();}
});
