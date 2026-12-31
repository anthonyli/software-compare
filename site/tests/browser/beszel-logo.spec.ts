import {test,expect} from '@playwright/test';
test('Beszel author-approved logo in desktop/mobile lists and detail',async({page})=>{
 await page.route('**/api/votes?*',route=>route.fulfill({json:{votes:[]}}));
 const verify=async(logo:import('@playwright/test').Locator)=>{
  await expect(logo).toHaveCount(1);await logo.scrollIntoViewIfNeeded();await expect(logo).toBeVisible();
  const img=logo.locator('img');await expect(img).toHaveAttribute('src','/product-logos/beszel.webp');
  await expect.poll(()=>img.evaluate((el:HTMLImageElement)=>[el.naturalWidth,el.naturalHeight])).toEqual([160,200]);
 };
 for(const [width,scope] of [[1280,'#matrix'],[390,'#card-list']] as const){
  await page.setViewportSize({width,height:900});
  await page.goto('/c/infrastructure-metrics-monitoring/');
  const entry=page.locator(scope+' [data-product-id="beszel"]');
  await verify(entry.locator('[data-product-logo="verified"]'));
  await expect(entry.locator('a[href="/p/infrastructure-metrics-monitoring/beszel/"]').first()).toBeVisible();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  await page.goto('/p/infrastructure-metrics-monitoring/beszel/');
  await verify(page.locator('.detail-hero [data-product-logo="verified"]'));
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 }
});
