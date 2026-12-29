import { test, expect } from '@playwright/test';

// One check per category, sharing the listing navigations for related products.
const categories = [
  [
    "host-configuration-management",
    [
      [
        "openvox",
        "webp",
        96,
        96
      ]
    ]
  ],
  [
    "api-mocking-tools",
    [
      [
        "wiremock",
        "webp",
        96,
        96
      ]
    ]
  ],
  [
    "kubernetes-gitops",
    [
      [
        "kluctl",
        "webp",
        96,
        96
      ]
    ]
  ],
  [
    "workflow-automation",
    [
      [
        "windmill",
        "webp",
        96,
        96
      ]
    ]
  ],
  [
    "crm-tools",
    [
      [
        "zoho-crm",
        "webp",
        96,
        96
      ]
    ]
  ],
  [
    "ai-image-workflows",
    [
      [
        "midjourney",
        "webp",
        96,
        96
      ]
    ]
  ]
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
    }
  }
  for (const [id, extension, naturalWidth, naturalHeight] of entries) {
    await page.goto(`/p/${category}/${id}/`);
    const badge=page.locator('.detail-hero [data-product-logo="verified"]').first();
    const img=badge.locator('img'); await expect(img).toBeVisible();
    await expect(img).toHaveAttribute('src',`/product-logos/${id}.${extension}`);
    await expect.poll(()=>img.evaluate((el:HTMLImageElement)=>[el.naturalWidth,el.naturalHeight])).toEqual([naturalWidth,naturalHeight]);
  }
});
