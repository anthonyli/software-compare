import {test,expect} from '@playwright/test';
const entries=[["host-configuration-management","salt","webp",192],["ai-code-review","greptile","webp",192]] as const;
for(const [category,id,extension,natural] of entries)test('verified local icon renders in both layouts and detail: '+id,async({page})=>{
 await page.route('**/api/votes?*',r=>r.fulfill({json:{votes:[]}}));
 for(const [width,scope] of [[1280,'#matrix'],[390,'#card-list']] as const){
  await page.setViewportSize({width,height:900});
  await page.goto('/c/'+category+'/');
  const badge=page.locator(scope+' [data-product-id="'+id+'"] [data-product-logo="verified"]').first();
  await badge.scrollIntoViewIfNeeded();await expect(badge).toBeVisible();
  const img=badge.locator('img');await expect(img).toHaveAttribute('src','/product-logos/'+id+'.'+extension);
  await expect.poll(()=>img.evaluate((node:HTMLImageElement)=>node.naturalWidth)).toBe(natural);
  await expect(badge).toHaveAttribute('aria-hidden','true');
 }
 await page.goto('/p/'+category+'/'+id+'/');
 const img=page.locator('.detail-hero [data-product-logo="verified"] img').first();
 await expect(img).toBeVisible();
 await expect(img).toHaveAttribute('src','/product-logos/'+id+'.'+extension);
 await expect.poll(()=>img.evaluate((node:HTMLImageElement)=>node.naturalWidth)).toBe(natural);
});
