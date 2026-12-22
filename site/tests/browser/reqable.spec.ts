import { expect, test } from '@playwright/test';

test('Reqable distinguishes standalone mobile from desktop features in both languages', async ({ page }) => {
  for (const width of [1280, 390]) {
    await page.setViewportSize({ width, height: 850 });
    await page.goto('/p/http-debugging/reqable/');
    await page.getByRole('button', { name: '中文', exact: true }).click();
    await expect(page.locator('.price-panel .t-zh').filter({ hasText: '免费社区版与付费专业版' })).toBeVisible();
    await expect(page.locator('.feature-list .t-zh').filter({ hasText: '独立移动端不提供断点' })).toBeVisible();
    await expect(page.locator('.feature-list .t-zh').filter({ hasText: '独立移动端支持范围尚不明确' })).toBeVisible();
    await page.getByRole('button', { name: 'EN', exact: true }).click();
    await expect(page.locator('.price-panel .t-en').filter({ hasText: 'free Community edition and a paid Professional edition' })).toBeVisible();
    await expect(page.locator('.feature-list .t-en').filter({ hasText: 'standalone mobile app does not offer breakpoints' })).toBeVisible();
    await expect(page.locator('.feature-list .t-en').filter({ hasText: 'Standalone mobile support was not verified' })).toBeVisible();
  }
});
