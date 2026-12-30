import { test, expect, type Locator } from '@playwright/test';

// One check per category, sharing the listing navigations for related products.
const categories = [
  [
    "text-expansion-tools",
    [
      [
        "textexpander",
        "webp",
        128,
        128
      ],
      [
        "typinator",
        "webp",
        128,
        128
      ]
    ]
  ],
  [
    "duplicate-file-finders",
    [
      [
        "nektony-duplicate-file-finder",
        "webp",
        128,
        128
      ]
    ]
  ],
  [
    "task-management-tools",
    [
      [
        "todoist",
        "webp",
        128,
        128
      ]
    ]
  ],
  [
    "pixel-art-editors",
    [
      [
        "pixaki",
        "webp",
        128,
        128
      ]
    ]
  ],
  [
    "ai-api-gateways",
    [
      [
        "litellm",
        "webp",
        128,
        128
      ]
    ]
  ],
  [
    "distributed-tracing",
    [
      [
        "zipkin",
        "webp",
        128,
        128
      ]
    ]
  ],
  ["batch-file-renamers", [["krename", "webp", 128, 128]]],
  ["ai-code-review", [["coderabbit", "webp", 128, 128]]],
  ["private-overlay-networks", [["netbird", "webp", 128, 128]]],
  ["wide-column-databases", [["scylladb", "webp", 1100, 845]]]
] as const;
for (const [category, entries] of categories) test(`verified product icon renders in ${category}`, async ({page}) => {
  await page.route('**/api/votes?*', r => r.fulfill({json:{votes:[]}}));
  for (const [width, scope] of [[1280, '#matrix'], [390, '#card-list']] as const) {
    await page.setViewportSize({width, height:900});
    await page.goto(`/c/${category}/`);
    for (const [id, extension, naturalWidth, naturalHeight] of entries) {
      const badge=page.locator(`${scope} [data-product-id="${id}"] [data-product-logo="verified"]`).first();
      await badge.scrollIntoViewIfNeeded(); await expect(badge).toBeVisible();
      const img=badge.locator('img'); await expect(img).toHaveAttribute('src',`/product-logos/${id}.${extension}`);
      await expect.poll(()=>img.evaluate((el:HTMLImageElement)=>[el.naturalWidth,el.naturalHeight])).toEqual([naturalWidth,naturalHeight]);
      await expect(badge).toHaveAttribute('aria-hidden','true');
      if (id==='todoist') await verifyTodoist(badge);
      if (id==='coderabbit') await verifyCodeRabbit(badge);
      if (id==='netbird') await verifyNetbird(badge);
    }
  }
  for (const [id, extension, naturalWidth, naturalHeight] of entries) {
    await page.goto(`/p/${category}/${id}/`);
    const badge=page.locator('.detail-hero [data-product-logo="verified"]').first();
    const img=badge.locator('img'); await expect(img).toBeVisible();
    await expect(img).toHaveAttribute('src',`/product-logos/${id}.${extension}`);
    await expect.poll(()=>img.evaluate((el:HTMLImageElement)=>[el.naturalWidth,el.naturalHeight])).toEqual([naturalWidth,naturalHeight]);
    if (id==='todoist') await verifyTodoist(badge);
      if (id==='coderabbit') await verifyCodeRabbit(badge);
      if (id==='netbird') await verifyNetbird(badge);
  }
});

async function verifyTodoist(badge: Locator) {
  const m=await badge.evaluate(el=>{
    const img=el.querySelector('img')!;
    const b=el.getBoundingClientRect(), i=img.getBoundingClientRect(), css=getComputedStyle(el);
    return {imgWidth:i.width,imgHeight:i.height,left:i.left-b.left,right:b.right-i.right,top:i.top-b.top,bottom:b.bottom-i.bottom,border:css.borderTopWidth,background:css.backgroundColor};
  });
  expect(m.imgHeight).toBeGreaterThanOrEqual(16);
  expect(m.imgWidth).toEqual(m.imgHeight);
  for(const v of [m.left,m.right,m.top,m.bottom]) expect(v+0.1).toBeGreaterThanOrEqual(m.imgHeight/2);
  expect(m.border).toBe('0px');
  expect(m.background).toBe('rgba(0, 0, 0, 0)');
}

async function verifyCodeRabbit(badge: Locator) {
  const m=await badge.evaluate(el=>{
    const img=el.querySelector('img')!;
    const b=el.getBoundingClientRect(), i=img.getBoundingClientRect(), css=getComputedStyle(el);
    return {imgWidth:i.width,imgHeight:i.height,left:i.left-b.left,right:b.right-i.right,top:i.top-b.top,bottom:b.bottom-i.bottom,border:css.borderTopWidth,background:css.backgroundColor};
  });
  expect(m.imgHeight).toBeGreaterThanOrEqual(18);
  expect(m.imgWidth).toEqual(m.imgHeight);
  for(const v of [m.left,m.right,m.top,m.bottom]) expect(v+0.1).toBeGreaterThanOrEqual(m.imgHeight);
  expect(m.border).toBe('0px');
  expect(m.background).toBe('rgba(0, 0, 0, 0)');
}

async function verifyNetbird(badge: Locator) {
  const m=await badge.evaluate(el=>{
    const img=el.querySelector('img')!;
    const b=el.getBoundingClientRect(), i=img.getBoundingClientRect(), css=getComputedStyle(el);
    return {imgWidth:i.width,imgHeight:i.height,w:b.width,h:b.height,border:css.borderTopWidth,background:css.backgroundColor};
  });
  expect(m.imgWidth).toEqual(m.w);
  expect(m.imgHeight).toEqual(m.h);
  expect(m.imgHeight*38/128).toBeGreaterThanOrEqual(16);
  expect(m.imgWidth*40/128).toBeGreaterThanOrEqual(m.imgHeight*38/128);
  expect(m.border).toBe('0px');
  expect(m.background).toBe('rgba(0, 0, 0, 0)');
}
