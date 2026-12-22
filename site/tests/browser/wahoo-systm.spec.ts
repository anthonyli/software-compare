import { expect, test } from '@playwright/test';
test('Wahoo SYSTM shows PRO and mobile trial terms in both languages', async ({ page }) => {
  for (const width of [1280, 390]) {
    await page.setViewportSize({ width, height: 850 });
    await page.goto('/p/cycling-tools/wahoo-systm/');
    await page.getByRole('button', { name: '中文', exact: true }).click();
    await expect(page.locator('.price-panel .t-zh').filter({ hasText: 'CORE 正式订阅不含 SYSTM' })).toBeVisible();
    await expect(page.locator('.feature-list .t-zh').filter({ hasText: '未核实任意 FIT/TCX' })).toBeVisible();
    await page.getByRole('button', { name: 'EN', exact: true }).click();
    await expect(page.locator('.price-panel .t-en').filter({ hasText: 'does not include ongoing SYSTM access' })).toBeVisible();
    await expect(page.locator('.feature-list .t-en').filter({ hasText: 'FIT or TCX files was not verified' })).toBeVisible();
  }
});
