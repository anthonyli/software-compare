import { expect, test } from '@playwright/test';

test('LibreCAD detail explains that stable DWG is import-only in both languages', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 850 });
  await page.goto('/c/cad/');
  await page.locator('a[href="/p/cad/librecad/"]:visible').first().click();
  await expect(page).toHaveURL(/\/p\/cad\/librecad\/$/);
  await page.getByRole('button', { name: '中文', exact: true }).click();
  await expect(page.locator('.feature-list .t-zh').filter({ hasText: '不支持直接写回 DWG' })).toBeVisible();
  await page.getByRole('button', { name: 'EN', exact: true }).click();
  await expect(page.locator('.feature-list .t-en').filter({ hasText: 'limited import only and cannot write DWG' })).toBeVisible();
});
