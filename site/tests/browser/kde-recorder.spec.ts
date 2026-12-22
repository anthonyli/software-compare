import { expect, test } from '@playwright/test';

test('KDE Recorder shows the channel and input distinction bilingually', async ({ page }) => {
  await page.setExtraHTTPHeaders({ 'CF-Connecting-IP': '198.51.100.175' });
  for (const width of [1280, 390]) {
    await page.setViewportSize({ width, height: 850 });
    await page.goto('/p/audio-recorders/kde-recorder/');
    for (const lang of ['zh-CN', 'en']) {
      await page.locator(`[data-lang="${lang}"]`).click();
      await expect(page.locator('.price-panel')).toContainText('Flathub 26.08.3', { useInnerText: true });
      await expect(page.locator('.feature-list')).toContainText(lang === 'en' ? 'does not mean per-app capture' : '不等于按应用录音', { useInnerText: true });
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  }
});

test('KDE Recorder uses its decoded local icon and links its credit from Terms', async ({ page, request }) => {
  const path = '/product-logos/kde-recorder.webp';
  await page.route('**/api/votes?*', route => route.fulfill({ json: { votes: [] } }));
  for (const width of [1280, 390]) {
    await page.setViewportSize({ width, height: 850 });
    await page.goto('/c/audio-recorders/');
    const layout = page.locator(width === 1280 ? '#matrix' : '#card-list');
    const icon = layout.locator('[data-product-id="kde-recorder"] [data-product-logo="verified"] img');
    await icon.scrollIntoViewIfNeeded();
    await expect(icon).toHaveAttribute('src', path);
    await expect.poll(() => icon.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBe(96);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  }

  await page.goto('/p/audio-recorders/kde-recorder/');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('KDE Recorder');
  const image = page.locator('.detail-hero [data-product-logo="verified"] img');
  await expect(image).toHaveAttribute('src', path);
  await expect(image).toHaveAttribute('alt', '');
  await expect.poll(() => image.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBe(96);

  await page.locator('footer a[href="/terms/"]').click();
  const section = page.locator('#icon-licenses');
  for (const [lang, label] of [['zh-CN', 'KDE Recorder 图标许可'], ['en', 'KDE Recorder icon license']]) {
    await page.locator(`[data-lang="${lang}"]`).click();
    await expect(section.getByRole('link', { name: label })).toHaveAttribute('href', '/licenses/product-logos/kde-recorder.txt');
  }
  const credit = await request.get('/licenses/product-logos/kde-recorder.txt');
  expect(credit.ok()).toBe(true);
  expect(await credit.text()).toContain('Copyright 2020 Jonah Brüchert');
  expect(await credit.text()).toContain('https://creativecommons.org/licenses/by/4.0/');
});
