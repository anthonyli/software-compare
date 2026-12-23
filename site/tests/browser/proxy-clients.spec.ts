import {test,expect} from '@playwright/test';
test.use({extraHTTPHeaders:{'CF-Connecting-IP':'192.0.2.135'}});
test('proxy category appears near homepage start and supports bilingual mobile tables',async({page})=>{
 await page.goto('/');await expect(page.locator('#group-network .dir-grid a[href="/c/proxy-clients/"]')).toBeVisible();
 for(const width of [1280,390]){await page.setViewportSize({width,height:900});await page.goto('/c/proxy-clients/');const list=page.locator(width===1280?'#matrix':'#card-list');for(const id of ['clash-verge-rev','clash-party','v2rayn'])await expect(list.locator(`[data-product-id="${id}"]`)).toBeVisible();await page.locator('[data-lang="en"]').click();await expect(page.locator('[data-proxy-notes]')).toContainText('returned 404');await expect(page.getByRole('heading',{name:'Proxy clients',exact:true})).toBeVisible();expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);}
 await page.goto('/p/proxy-clients/clash-party/');await expect(page.locator('body')).toContainText('The former Mihomo Party repository');
});

test('v2rayN details preserve conditional capability evidence in English',async({page})=>{
 await page.goto('/p/proxy-clients/v2rayn/');
 await page.locator('[data-lang="en"]').click();
 await expect(page.locator('body')).toContainText('Xray supports only the gvisor stack');
 await expect(page.locator('body')).toContainText('Automatic cross-device or cloud sync is unverified');
 await expect(page.locator('body')).toContainText('platforms were not individually tested');
});

test('Hiddify license caveat, free profile boundary and config backup appear in both locales',async({page})=>{
 for(const width of [1280,390]){
  await page.setViewportSize({width,height:900}); await page.goto('/c/proxy-clients/');
  const list=page.locator(width===1280?'#matrix':'#card-list');
  await expect(list.locator('[data-product-id="hiddify-app"]')).toBeVisible();
  await page.goto('/p/proxy-clients/hiddify-app/');
  for(const lang of ['zh-CN','en']){
   await page.locator(`[data-lang="${lang}"]`).click();const active=lang==='en'?'en':'zh';
   await expect(page.locator(`.t-${active}`).filter({hasText:lang==='en'?'written consent for commercial use':'商用需书面同意'}).first()).toBeVisible();
   const rows=page.locator('.feature-row');await expect(rows).toHaveCount(4);
   await expect(rows.nth(2).locator(`p .t-${active}`)).toContainText(lang==='en'?'not automatic cloud sync':'不等于自动云同步');
   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  }
 }
});
