import {test,expect} from '@playwright/test';
const entries = [
  [
    "document-databases",
    "mongodb"
  ],
  [
    "file-sync",
    "nextcloud"
  ]
] as const;
for (const [category,id] of entries) test(`batch 19 product icon renders in ${category}/${id}`,async({page})=>{
 await page.route('**/api/votes?*',r=>r.fulfill({json:{votes:[]}}));
 for (const [width,scope] of [[1280,'#matrix'],[390,'#card-list']] as const) {
  await page.setViewportSize({width,height:900});await page.goto(`/c/${category}/`);
  const row=page.locator(`${scope} [data-product-id="${id}"]`).first();
  const badge=row.locator('[data-product-logo="verified"]').first();
  await badge.scrollIntoViewIfNeeded();await expect(badge).toBeVisible();
  const img=badge.locator('img');await expect(img).toHaveAttribute('src',`/product-logos/${id}.webp`);
  await expect.poll(()=>img.evaluate((el:HTMLImageElement)=>[el.naturalWidth,el.naturalHeight])).toEqual([128,128]);
  await expect(badge).toHaveAttribute('aria-hidden','true');
  const geometry=await img.evaluate(el=>({width:el.getBoundingClientRect().width,height:el.getBoundingClientRect().height}));
  if(id==='nextcloud'){
   expect(geometry.width*84/128).toBeGreaterThanOrEqual(50);
   expect(geometry.width*22/128).toBeGreaterThanOrEqual(geometry.height*38/128/2);
  }
  if(id==='mongodb'){
   const symbol=badge.locator('span').filter({hasText:'®'});
   await expect(symbol).toBeVisible();
   const symbolRect=await symbol.boundingBox(), imageRect=await img.boundingBox();
   expect(symbolRect!.x).toBeGreaterThan(imageRect!.x+imageRect!.width*87/128);
  }
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 }
 await page.goto(`/p/${category}/${id}/`);
 const badge=page.locator('.detail-hero [data-product-logo="verified"]').first();
 await expect(badge).toBeVisible();
 await expect(badge.locator('img')).toHaveAttribute('src',`/product-logos/${id}.webp`);
 if(id==='mongodb') await expect(badge.getByText('®')).toBeVisible();
 if(id==='nextcloud') expect(await badge.locator('img').evaluate(el=>el.getBoundingClientRect().width*84/128)).toBeGreaterThanOrEqual(50);
});
