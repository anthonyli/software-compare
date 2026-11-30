import { expect, test } from '@playwright/test';

test('Zen Browser is discoverable and shows desktop feature boundaries in both languages', async ({ page }) => {
  for (const width of [1280, 390]) {
    await page.setViewportSize({ width, height: 850 });
    await page.goto('/');
    const input = page.locator('#site-search-hero');
    await input.fill('Zen Browser');
    const results = input.locator('../..').locator('[data-search-results]');
    await results.locator('a[href="/p/browsers/zen-browser/"]').click();
    await expect(page).toHaveURL(/\/p\/browsers\/zen-browser\/$/);
    await page.getByRole('button', { name: '中文', exact: true }).click();
    await expect(page.locator('.price-panel .t-zh').filter({ hasText: '暂无官方 Android' })).toBeVisible();
    await expect(page.locator('.feature-list .t-zh').filter({ hasText: '不等同于 AI 摘要' })).toBeVisible();
    await page.getByRole('button', { name: 'EN', exact: true }).click();
    await expect(page.locator('.price-panel .t-en').filter({ hasText: 'Widevine DRM warning to Windows and macOS' })).toBeVisible();
    await expect(page.locator('.feature-list .t-en').filter({ hasText: 'not AI summarization' })).toBeVisible();
    await page.goto('/c/browsers/');
    await expect(page.locator('a[href="/p/browsers/zen-browser/"]:visible').first()).toBeVisible();
  }
});
