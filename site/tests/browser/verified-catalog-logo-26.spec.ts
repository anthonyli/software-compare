// SPDX-License-Identifier: Apache-2.0
import { expect, test } from '@playwright/test';

test.use({ extraHTTPHeaders: { 'CF-Connecting-IP': '203.0.113.230' } });

for (const [category, id, height] of [
  ['outdoor-navigation', 'alltrails', 74],
  ['mac-display-controls', 'betterdisplay', 96],
  ['video-editors', 'davinci-resolve', 96],
  ['compositing', 'fusion-studio', 96],
  ['mac-utilities', 'istat-menus', 96],
  ['ai-agent-workbenches', 'paradev', 96],
  ['transactional-email', 'resend', 96],
  ['cycling-tools', 'rouvy', 96],
  ['time-tracking-tools', 'kimai', 96],
] as const) {
  test(`official ${id} mark renders locally in tables, cards and the detail page`, async ({ page }) => {
    const path = `/product-logos/${id}.webp`;
    for (const [width, scope] of [[1280, '#matrix'], [390, '#card-list']] as const) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(`/c/${category}/`);
      const img = page.locator(`${scope} [data-product-id="${id}"] [data-product-logo="verified"] img`);
      await img.scrollIntoViewIfNeeded();
      await expect(img).toHaveAttribute('src', path);
      await expect.poll(() => img.evaluate((el: HTMLImageElement) => [el.naturalWidth, el.naturalHeight])).toEqual([96, height]);
    }
    await page.goto(`/p/${category}/${id}/`);
    const detail = page.locator('.detail-hero [data-product-logo="verified"] img');
    await expect(detail).toHaveAttribute('src', path);
    await expect.poll(() => detail.evaluate((el: HTMLImageElement) => [el.naturalWidth, el.naturalHeight])).toEqual([96, height]);
  });
}
