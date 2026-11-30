import { expect, test } from '@playwright/test';

test('Flet details explain release tooling and Python web runtimes in both languages', async ({ page }) => {
  for (const width of [1280, 390]) {
    await page.setViewportSize({ width, height: 850 });
    await page.goto('/c/mobile-frameworks/');
    await page.locator('a[href="/p/mobile-frameworks/flet/"]:visible').first().click();
    await expect(page).toHaveURL(/\/p\/mobile-frameworks\/flet\/$/);
    await page.getByRole('button', { name: '中文', exact: true }).click();
    await expect(page.locator('.price-panel .t-zh').filter({ hasText: '发布构建需要 Flutter SDK' })).toBeVisible();
    await expect(page.locator('.feature-list .t-zh').filter({ hasText: '静态版用 Pyodide 在浏览器运行 Python' })).toBeVisible();
    await page.getByRole('button', { name: 'EN', exact: true }).click();
    await expect(page.locator('.price-panel .t-en').filter({ hasText: 'Release builds require the Flutter SDK' })).toBeVisible();
    await expect(page.locator('.feature-list .t-en').filter({ hasText: 'Static builds run Python in the browser with Pyodide' })).toBeVisible();
  }
});
