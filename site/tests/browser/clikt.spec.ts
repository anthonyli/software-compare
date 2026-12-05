import { expect, test } from '@playwright/test';

test('Clikt shows Fish and standard-package boundaries in both languages', async ({ page }) => {
  for (const width of [1280, 390]) {
    await page.setViewportSize({ width, height: 850 });
    await page.goto('/p/cli-frameworks/clikt/');
    await page.getByRole('button', { name: '中文', exact: true }).click();
    await expect(page.locator('.price-panel .t-zh').filter({ hasText: 'clikt-core 是独立模块' })).toBeVisible();
    await expect(page.locator('.feature-list .t-zh').filter({ hasText: 'Fish 不支持所有高级补全规则' })).toBeVisible();
    await page.getByRole('button', { name: 'EN', exact: true }).click();
    await expect(page.locator('.price-panel .t-en').filter({ hasText: 'clikt-core is a separate module' })).toBeVisible();
    await expect(page.locator('.feature-list .t-en').filter({ hasText: 'Fish lacks some advanced completion features' })).toBeVisible();
  }
});
