// SPDX-License-Identifier: Apache-2.0
import { expect, test } from '@playwright/test';

test.use({ extraHTTPHeaders: { 'CF-Connecting-IP': '198.51.100.220' } });

for (const [category, id, extension, longEdge] of [
  ['outdoor-navigation', 'avenza-maps', 'png', 322],
  ['code-editors', 'sublime-text', 'png', 192],
  ['antivirus-security', 'wazuh', 'webp', 96],
  ['tui-frameworks', 'textual', 'webp', 96],
  ['converters', 'pandoc', 'webp', 96],
  ['screen-recorders', 'flashback-express', 'webp', 96],
  ['antivirus-security', 'crowdsec', 'webp', 32],
] as const) {
  test(`official ${id} mark renders in the comparison and product page`, async ({ page }) => {
    const src = `/product-logos/${id}.${extension}`;
    for (const width of [1280, 390]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(`/c/${category}/`);
      const scope = width === 1280 ? '#matrix' : '#card-list';
      const img = page.locator(`${scope} [data-product-id="${id}"] [data-product-logo="verified"] img`);
      await img.scrollIntoViewIfNeeded();
      await expect(img).toHaveAttribute('src', src);
      await expect.poll(() => img.evaluate((el: HTMLImageElement) => Math.max(el.naturalWidth, el.naturalHeight))).toBe(longEdge);
    }
    await page.goto(`/p/${category}/${id}/`);
    const img = page.locator('.detail-hero [data-product-logo="verified"] img');
    await expect(img).toHaveAttribute('src', src);
    await expect.poll(() => img.evaluate((el: HTMLImageElement) => Math.max(el.naturalWidth, el.naturalHeight))).toBe(longEdge);
  });
}
