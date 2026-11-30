import { expect, test } from '@playwright/test';

test('Onshape shows public Free documents and PDF export limits in both languages', async ({ page }) => {
  for (const width of [1280, 390]) {
    await page.setViewportSize({ width, height: 850 });
    await page.goto('/c/cad/');
    await page.locator('a[href="/p/cad/onshape/"]:visible').first().click();
    await expect(page).toHaveURL(/\/p\/cad\/onshape\/$/);
    await page.getByRole('button', { name: '中文', exact: true }).click();
    await expect(page.locator('.price-panel .t-zh').filter({ hasText: '所有文档公开' })).toBeVisible();
    await expect(page.locator('.feature-list .t-zh').filter({ hasText: 'PDF 导出，未列 SVG' })).toBeVisible();
    await page.getByRole('button', { name: 'EN', exact: true }).click();
    await expect(page.locator('.price-panel .t-en').filter({ hasText: 'all documents are public' })).toBeVisible();
    await expect(page.locator('.feature-list .t-en').filter({ hasText: 'PDF export for drawings, not SVG' })).toBeVisible();
  }
});
