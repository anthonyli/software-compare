import {test,expect} from '@playwright/test';
const entries = [
  [
    "email-clients",
    "mimestream"
  ],
  [
    "ai-image-workflows",
    "recraft"
  ],
  [
    "mac-battery-tools",
    "energiza"
  ],
  [
    "workflow-automation",
    "make"
  ],
  [
    "task-management-tools",
    "ticktick"
  ],
  [
    "static-site-generators",
    "astro"
  ],
  [
    "vector-databases",
    "qdrant"
  ],
  [
    "ai-api-gateways",
    "bifrost-gateway"
  ],
  [
    "email-clients",
    "thunderbird"
  ],
  [
    "business-intelligence",
    "evidence"
  ],
  [
    "static-site-generators",
    "eleventy"
  ],
  [
    "api-mocking-tools",
    "msw"
  ]
] as const;
for (const [category,id] of entries) test(`batch 18 product icon renders in ${category}/${id}`,async({page})=>{
 await page.route('**/api/votes?*',r=>r.fulfill({json:{votes:[]}}));
 for (const [width,scope] of [[1280,'#matrix'],[390,'#card-list']] as const) {
  await page.setViewportSize({width,height:900});await page.goto(`/c/${category}/`);
  const badge=page.locator(`${scope} [data-product-id="${id}"] [data-product-logo="verified"]`).first();
  await badge.scrollIntoViewIfNeeded();await expect(badge).toBeVisible();
  const img=badge.locator('img');await expect(img).toHaveAttribute('src',`/product-logos/${id}.webp`);
  await expect.poll(()=>img.evaluate((el:HTMLImageElement)=>[el.naturalWidth,el.naturalHeight])).toEqual([128,128]);
  await expect(badge).toHaveAttribute('aria-hidden','true');
  if (id==='astro'||id==='qdrant'||id==='bifrost-gateway'||id==='thunderbird'||id==='evidence') {
   const s=await badge.evaluate(el=>({size:el.querySelector('img')!.getBoundingClientRect().height,border:getComputedStyle(el).borderTopWidth}));
   const h=id==='astro'||id==='thunderbird'?80:id==='qdrant'?72:id==='evidence'?68:90;
   expect(s.size*h/128).toBeGreaterThanOrEqual(24);
   expect(s.border).toBe('0px');
   if(id==='qdrant') expect(s.size*28/128).toBeGreaterThanOrEqual(s.size*h/128*30/80);
   if(id==='bifrost-gateway') expect(s.size*19/128).toBeGreaterThanOrEqual(s.size*h/128*21.92/110);
  }
 }
 await page.goto(`/p/${category}/${id}/`);
 const img=page.locator('.detail-hero [data-product-logo="verified"] img').first();
 await expect(img).toBeVisible();await expect(img).toHaveAttribute('src',`/product-logos/${id}.webp`);
 await expect.poll(()=>img.evaluate((el:HTMLImageElement)=>[el.naturalWidth,el.naturalHeight])).toEqual([128,128]);
});
