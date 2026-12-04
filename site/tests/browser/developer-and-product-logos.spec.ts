import { expect, test } from '@playwright/test';

const groups = {
  '3d-print-slicers': ['orcaslicer'],
  'animation-3d': ['zbrush'],
  'browsers': ['vivaldi'],
  'cad': ['qcad-professional'],
  'cli-frameworks': ['clikt', 'yargs'],
  'git-clients': ['git-cola', 'gitkraken-desktop', 'sourcetree', 'tortoisegit'],
  'mobile-app-ui-testing': ['patrol'],
  'password-managers': ['1password'],
  'mobile-frameworks': ['flet', 'ionic-framework', 'kivy', 'lynx', 'taro'],
  'outdoor-navigation': ['gpx-studio'],
  'screen-recorders': ['loom'],
  'tui-frameworks': ['ink', 'prompt-toolkit'],
  'vpn-clients': ['softether'],
  'website-to-desktop': ['pwabuilder'],
  'web-analytics': ['goatcounter', 'simple-analytics', 'swetrix'],
} as const;

test.beforeEach(async ({ page }) => {
  await page.route('**/api/votes?*', route => route.fulfill({ json: { votes: [] } }));
});

for (const [category, ids] of Object.entries(groups)) {
  test(`new ${category} logos render locally in both layouts and on product pages`, async ({ page }) => {
    const imagePath = (id: string) => `/product-logos/${id}.${['goatcounter', 'gitkraken-desktop', '1password'].includes(id) ? 'png' : 'webp'}`;
    for (const width of [1280, 390]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(`/c/${category}/`);
      const layout = page.locator(width === 1280 ? '#matrix' : '#card-list');
      for (const id of ids) {
        const item = layout.locator(`[data-product-id="${id}"]`);
        const image = item.locator('[data-product-logo="verified"] img');
        await image.scrollIntoViewIfNeeded();
        await expect(image).toHaveAttribute('src', imagePath(id));
        await expect.poll(() => image.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0);
        if (id === 'simple-analytics') {
          await expect(item.locator('a[data-selection-official]')).toHaveAttribute('href', 'https://www.simpleanalytics.com/');
        }
      }
      for (const id of ids) {
        await page.goto(`/p/${category}/${id}/`);
        const hero = page.locator('.detail-hero');
        const image = hero.locator('[data-product-logo="verified"] img');
        await expect(image).toHaveAttribute('src', imagePath(id));
        await expect(image).toHaveAttribute('alt', '');
        await expect.poll(() => image.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0);
        if (id === 'simple-analytics') {
          await expect(hero.locator('a[data-selection-official]')).toHaveAttribute('href', 'https://www.simpleanalytics.com/');
        }
      }
    }
  });
}
