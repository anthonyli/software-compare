import { expect, test } from '@playwright/test';

test('outdoor GPX comparison and export plan restrictions are bilingual', async ({ page }) => {
  for (const width of [1280, 390]) {
    await page.setViewportSize({ width, height: 850 });
    await page.goto('/c/outdoor-navigation/');
    const matrix = page.locator(width >= 1024 ? '#matrix' : '#card-list');
    await page.locator('[data-lang="zh-CN"]').click();
    await expect(matrix.getByText('GPX 文件导出', { exact: true }).first()).toBeVisible();
    await page.locator('[data-lang="en"]').click();
    await expect(matrix.getByText('GPX file export', { exact: true }).first()).toBeVisible();
    await page.goto('/p/outdoor-navigation/alltrails/');
    const row = page.locator('.feature-row').filter({ hasText: 'GPX file export' });
    await expect(row.locator('.t-en').filter({ hasText: 'Exporting verified trails requires Plus or Peak' })).toBeVisible();
    await page.locator('[data-lang="zh-CN"]').click();
    await expect(row.locator('.t-zh').filter({ hasText: '导出官方核实路线需 Plus 或 Peak' })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  }
});
