import { test, expect } from '@playwright/test';

// One check per category, sharing the listing navigations for related products.
const categories = [
  [
    "programmatic-video",
    [
      [
        "manim-community",
        "webp",
        96,
        96
      ]
    ]
  ],
  [
    "mind-mapping-tools",
    [
      [
        "freeplane",
        "webp",
        96,
        96
      ]
    ]
  ],
  [
    "diagrams-as-code",
    [
      [
        "mermaid",
        "webp",
        96,
        96
      ]
    ]
  ],
  [
    "desktop-package-managers",
    [
      [
        "scoop",
        "webp",
        96,
        96
      ],
      [
        "macports",
        "webp",
        96,
        96
      ]
    ]
  ],
  [
    "self-hosted-dns",
    [
      [
        "pi-hole",
        "webp",
        96,
        96
      ]
    ]
  ],
  [
    "self-hosted-book-libraries",
    [
      [
        "audiobookshelf",
        "webp",
        96,
        96
      ]
    ]
  ],
  [
    "self-hosted-wikis",
    [
      [
        "xwiki",
        "webp",
        96,
        26
      ]
    ]
  ],
  [
    "python-unit-testing",
    [
      [
        "hypothesis",
        "webp",
        95,
        96
      ]
    ]
  ],
  [
    "mac-window-layouts",
    [
      [
        "yabai",
        "webp",
        96,
        96
      ]
    ]
  ],
  [
    "content-management-systems",
    [
      [
        "wordpress",
        "webp",
        96,
        96
      ]
    ]
  ],
  [
    "desktop-input-automation",
    [
      [
        "hammerspoon-2",
        "webp",
        96,
        92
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
