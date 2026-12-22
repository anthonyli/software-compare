// SPDX-License-Identifier: Apache-2.0
import { expect, test, type Locator } from '@playwright/test';

test.use({ extraHTTPHeaders: { 'CF-Connecting-IP': '203.0.113.228' } });

async function expectLogo(img: Locator, path: string) {
  await expect(img).toHaveAttribute('src', path);
  await expect.poll(() => img.evaluate((el: HTMLImageElement) => [el.naturalWidth, el.naturalHeight])).toEqual([96, 96]);
}

for (const [category, id] of [
  ['mobile-frameworks', 'gio'],
  ['note-taking', 'memos'],
  ['rss-readers', 'tiny-tiny-rss'],
  ['webpage-archiving', 'webscrapbook'],
] as const) {
  test(`official ${id} mark renders at the correct size`, async ({ page }) => {
    const compactPath = `/product-logos/${id}.webp`;
    const detailPath = id === 'memos' ? '/product-logo-variants/memos-regular.webp' : compactPath;
    for (const [width, scope] of [[1280, '#matrix'], [390, '#card-list']] as const) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(`/c/${category}/`);
      const img = page.locator(`${scope} [data-product-id="${id}"] [data-product-logo="verified"] img`);
      await img.scrollIntoViewIfNeeded();
      await expectLogo(img, compactPath);
      if (id === 'memos') expect((await img.boundingBox())!.width).toBeLessThanOrEqual(32);
    }
    await page.goto(`/p/${category}/${id}/`);
    const img = page.locator('.detail-hero [data-product-logo="verified"] img');
    await expectLogo(img, detailPath);
    if (id === 'memos') expect((await img.boundingBox())!.width).toBeGreaterThan(32);
  });
}
