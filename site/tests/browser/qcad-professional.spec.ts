import { expect, test } from '@playwright/test';

test('QCAD Professional distinguishes license duration and DWG limits in both languages', async ({ page }) => {
  for (const width of [1280, 390]) {
    await page.setViewportSize({ width, height: 850 });
    await page.goto('/c/cad/');
    await page.locator('a[href="/p/cad/qcad-professional/"]:visible').first().click();
    await expect(page).toHaveURL(/\/p\/cad\/qcad-professional\/$/);
    await page.getByRole('button', { name: '中文', exact: true }).click();
    await expect(page.locator('.price-panel .t-zh').filter({ hasText: '包含一年更新' })).toBeVisible();
    await expect(page.locator('.feature-list .t-zh').filter({ hasText: 'R9 和 R10 只读' })).toBeVisible();
    await page.getByRole('button', { name: 'EN', exact: true }).click();
    await expect(page.locator('.price-panel .t-en').filter({ hasText: 'perpetual single-user license with one year of updates' })).toBeVisible();
    await expect(page.locator('.feature-list .t-en').filter({ hasText: 'R9 and R10 are read-only' })).toBeVisible();
  }
});
