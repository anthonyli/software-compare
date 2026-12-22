// SPDX-License-Identifier: Apache-2.0
import { expect, test } from '@playwright/test';

test.use({ extraHTTPHeaders: { 'CF-Connecting-IP': '203.0.113.227' } });

for (const [category, id, dimensions] of [
  ['rss-readers', 'inoreader', [96, 96]],
  ['web-analytics', 'rybbit', [96, 63]],
  ['rss-readers', 'newsblur', [96, 96]],
  ['rss-readers', 'vienna-rss', [96, 96]],
  ['terminal-emulators', 'kitty', [96, 96]],
  ['tui-frameworks', 'notcurses', [64, 64]],
  ['rss-readers', 'feeder-android', [96, 96]],
  ['terminal-emulators', 'tabby-terminal', [64, 64]],
  ['rss-readers', 'commafeed', [96, 96]],
  ['mobile-frameworks', 'fyne', [96, 96]],
] as const) {
  test(`official ${id} mark renders on desktop, mobile and product detail`, async ({ page }) => {
    const src = `/product-logos/${id}.webp`;
    for (const [width, scope] of [[1280, '#matrix'], [390, '#card-list']] as const) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(`/c/${category}/`);
      const img = page.locator(`${scope} [data-product-id="${id}"] [data-product-logo="verified"] img`);
      await img.scrollIntoViewIfNeeded();
      await expect(img).toHaveAttribute('src', src);
      await expect.poll(() => img.evaluate((el: HTMLImageElement) => [el.naturalWidth, el.naturalHeight])).toEqual(dimensions);
    }
    await page.goto(`/p/${category}/${id}/`);
    const img = page.locator('.detail-hero [data-product-logo="verified"] img');
    await expect(img).toHaveAttribute('src', src);
    await expect.poll(() => img.evaluate((el: HTMLImageElement) => [el.naturalWidth, el.naturalHeight])).toEqual(dimensions);
  });
}
