import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.route('**/api/votes?*', route => route.fulfill({ json: { votes: [] } }));
});

for (const [category, id, naturalSize, ext = 'webp'] of [
  ['archivers', 'nanazip', 64],
  ['remote-desktop', 'remmina', 96],
  ['mobile-frameworks', 'tauri', 96],
  ['ai-memory', 'screenpipe', 96],
  ['converters', 'handbrake', 96],
  ['ai-assistants', 'lm-studio', 96],
  ['transactional-email', 'mailersend', 96],
  ['http-debugging', 'proxyman', 96],
  ['cycling-tools', 'trainingpeaks', 96],
  ['ai-coding', 'cursor', 96],
  ['fitness-training', 'hevy', 96],
  ['mac-utilities', 'alttab', 96],
  ['tui-frameworks', 'urwid', 96],
  ['rss-readers', 'feedbin', 96],
  ['3d-print-slicers', 'prusaslicer', 96],
  ['cli-frameworks', 'go-kong', 96],
  ['terminal-emulators', 'warp-terminal', 96],
  ['ai-assistants', 'kimi', 540, 'png'],
  ['vpn-clients', 'proton-vpn', 96],
  ['pdf-tools', 'libreoffice', 96],
  ['spreadsheets', 'libreoffice-calc', 96],
  ['presentation-tools', 'libreoffice-impress', 96],
  ['word-processors', 'libreoffice-writer', 96],
  ['mac-utilities', 'mac-stats', 96],
  ['cad', 'freecad', 96],
  ['converters', 'ffmpeg', 64],
  ['mobile-frameworks', 'dioxus', 96],
  ['mobile-screen-mirroring', 'scrcpy', 96],
  ['fitness-training', 'wger', 96],
  ['vector-graphics', 'inkscape', 96],
] as const) {
  test(`official ${id} icon load on desktop, mobile and details`, async ({ page }) => {
    for (const width of [1280, 390]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(`/c/${category}/`);
      const layout = page.locator(width === 1280 ? '#matrix' : '#card-list');
      const image = layout.locator(`[data-product-id="${id}"] [data-product-logo="verified"] img`);
      await image.scrollIntoViewIfNeeded();
      await expect(image).toHaveAttribute('src', `/product-logos/${id}.${ext}`);
      await expect.poll(() => image.evaluate((img: HTMLImageElement) => Math.max(img.naturalWidth, img.naturalHeight))).toBe(naturalSize);
    }
    await page.goto(`/p/${category}/${id}/`);
    const image = page.locator('.detail-hero [data-product-logo="verified"] img');
    await expect(image).toHaveAttribute('alt', '');
    await expect.poll(() => image.evaluate((img: HTMLImageElement) => Math.max(img.naturalWidth, img.naturalHeight))).toBe(naturalSize);
  });
}

test('the inkscape detail identifies the official project by its required trademark name', async ({ page }) => {
  await page.goto('/p/vector-graphics/inkscape/');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Inkscape™');
});
