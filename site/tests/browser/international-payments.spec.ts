import {test,expect} from '@playwright/test';
// Dedicated TEST-NET client preserves the real Worker API and production limits.
test.use({extraHTTPHeaders:{'CF-Connecting-IP':'192.0.2.241'}});
test('payment eligibility, transaction fees and illustrations render bilingually',async({page})=>{
 for(const width of [1280,390]){
  await page.setViewportSize({width,height:900});await page.goto('/');
  const card=page.locator('a.dir-card[href="/c/international-payments/"]');await card.scrollIntoViewIfNeeded();await expect(card).toBeVisible();await expect.poll(()=>card.locator('img').evaluate((img:HTMLImageElement)=>img.complete&&img.naturalWidth>0)).toBe(true);
  await page.screenshot({path:`../docs/design/previews/payment-page-home-${width}.png`});
  await page.goto('/c/international-payments/');await page.locator('[data-lang="zh-CN"]').click();
  const list=page.locator(width===1280?'#matrix':'#card-list');
  for(const id of ['dodo-payments','creem','paddle','lemon-squeezy','stripe-payments','waffo-pancake'])await expect(list.locator(`[data-product-id="${id}"]`)).toBeVisible();
  await expect(list).toContainText('4% + USD 0.40');await expect(list).not.toContainText('$4%');
  await page.screenshot({path:`../docs/design/previews/payment-page-zh-${width}.png`,fullPage:true});
  await page.locator('[data-lang="en"]').click();await expect(page.locator('h1 .t-en')).toHaveText('International payment platforms');await expect(list).toContainText('successful transaction');await expect(list).toContainText('Mainland China');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  await page.screenshot({path:`../docs/design/previews/payment-page-en-${width}.png`,fullPage:true});
 }
 await page.goto('/p/international-payments/dodo-payments/');await expect(page.locator('body')).toContainText('4% + USD 0.40');await expect(page.locator('body')).not.toContainText('$4%');await expect(page.locator('body')).toContainText('income-tax');
 await page.screenshot({path:'../docs/design/previews/payment-page-detail.png'});
});

for(const width of [1280,390]){
 test(`Stripe MoR signup boundaries and extra fees at ${width}px`,async({page})=>{
  await page.setViewportSize({width,height:900});
  await page.goto('/c/international-payments/');
  const list=page.locator(width===1280?'#matrix':'#card-list');
  await expect(list.locator('[data-product-id="stripe-payments"]')).toBeVisible();
  await list.locator('a[href="/p/international-payments/stripe-managed-payments/"]:visible').first().click();
  for(const [lang, cls, note] of [['zh-CN','zh','中国香港在列'],['en','en','Hong Kong is listed']]){
   await page.locator(`[data-lang="${lang}"]`).click();
   await expect(page.locator('.feature-row').nth(2).locator(`p .t-${cls}`)).toContainText(note);
   await expect(page.locator('body')).toContainText('3.5%');
   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  }
 });
}

test('Waffo keeps buyer wallets and mainland payouts distinct in both languages',async({page})=>{
 await page.setViewportSize({width:390,height:900});
 await page.goto('/p/international-payments/waffo-pancake/');
 for(const [lang, cls, beta, limit] of [['zh-CN','zh','处于测试阶段','每自然月累计最多 1,000 元人民币'],['en','en','company bank accounts are in beta','CNY 1,000 total per buyer per calendar month']]){
  await page.locator(`[data-lang="${lang}"]`).click();
  await expect(page.locator('.feature-row').nth(2).locator(`p .t-${cls}`)).toContainText(beta);
  await expect(page.locator('.feature-row').nth(7).locator(`p .t-${cls}`)).toContainText(limit);
  await expect(page.locator('body')).toContainText('3.9% + USD 0.50');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 }
});

test('Polar separates mainland seller and buyer wallet boundaries in both layouts',async({page})=>{
 for(const width of [1280,390]){
  await page.setViewportSize({width,height:900});await page.goto('/c/international-payments/');
  const list=page.locator(width===1280?'#matrix':'#card-list');
  await expect(list.locator('[data-product-id="polar"]')).toBeVisible();
  await page.goto('/p/international-payments/polar/');
  for(const [lang,cls,seller,wallet,card] of [
   ['zh-CN','zh','中国大陆不在官方卖家提现名单内','不支持订阅','信用卡和借记卡支持订阅'],
   ['en','en','Mainland China is not on the official seller payout list','subscriptions are not supported','Credit and debit cards support subscriptions'],
  ]){
   await page.locator(`[data-lang="${lang}"]`).click();
   const rows=page.locator('.feature-row');
   for(const i of [1,2]) await expect(rows.nth(i).locator(`p .t-${cls}`)).toContainText(seller);
   await expect(rows.nth(5).locator(`p .t-${cls}`)).toContainText(card);
   for(const i of [6,7]) await expect(rows.nth(i).locator(`p .t-${cls}`)).toContainText(wallet);
   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  }
 }
});
