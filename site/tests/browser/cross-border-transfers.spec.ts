import { expect, test } from '@playwright/test';

test.use({ extraHTTPHeaders: { 'CF-Connecting-IP': '198.51.100.239' } });

test('cross-border account comparison and bilingual Wise detail are linked', async ({ page }) => {
  await page.goto('/c/cross-border-transfers/');
  const table = page.locator('#matrix');
  await expect(table.getByRole('link', { name: 'Payoneer', exact: true }).first()).toBeVisible();
  await expect(table.getByRole('link', { name: 'Airwallex', exact: true }).first()).toBeVisible();
  await page.locator('[data-lang="en"]').click();
  await expect(table.locator('thead')).toContainText('Local foreign-currency account details');
  await table.getByRole('link', { name: 'Wise', exact: true }).first().click();
  await expect(page).toHaveURL(/\/p\/cross-border-transfers\/wise\/$/);
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page.locator('.feature-row').getByText('does not include local USD or CNY receiving details', { exact: false })).toBeVisible();
  await page.locator('[data-lang="zh-CN"]').click();
  await expect(page.locator('.feature-row').getByText('未提供本地 USD 或本地 CNY 收款资料', { exact: false })).toBeVisible();
});
