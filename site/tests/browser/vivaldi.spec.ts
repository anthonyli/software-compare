import { expect, test } from '@playwright/test';

test('Vivaldi is discoverable and explains privacy and manual tab tiling in both languages', async ({ page }) => {
  for (const width of [1280, 390]) {
    await page.setViewportSize({ width, height: 850 });
    await page.goto('/');
    const input = page.locator('#site-search-hero');
    await input.fill('vivaldi');
    const results = input.locator('../..').locator('[data-search-results]');
    await results.locator('a[href="/p/browsers/vivaldi/"]').click();
    await expect(page).toHaveURL(/\/p\/browsers\/vivaldi\/$/);
    await page.getByRole('button', { name: '中文', exact: true }).click();
    await expect(page.locator('.price-panel .t-zh').filter({ hasText: '浏览器并非整体开源' })).toBeVisible();
    await expect(page.locator('.feature-list .t-zh').filter({ hasText: '不等于让 AI 跨标签读取内容' })).toBeVisible();
    await page.getByRole('button', { name: 'EN', exact: true }).click();
    await expect(page.locator('.price-panel .t-en').filter({ hasText: 'not fully open source' })).toBeVisible();
    await expect(page.locator('.feature-list .t-en').filter({ hasText: 'do not establish cross-tab AI context' })).toBeVisible();
    await page.goto('/c/browsers/');
    await expect(page.locator('a[href="/p/browsers/vivaldi/"]:visible').first()).toBeVisible();
  }
});
