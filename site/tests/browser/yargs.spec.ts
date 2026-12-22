import { expect, test } from '@playwright/test';

test('yargs links from the CLI category and explains runtime and shell support in both languages', async ({ page }) => {
  for (const width of [1280, 390]) {
    await page.setViewportSize({ width, height: 850 });
    await page.goto('/c/cli-frameworks/');
    await page.locator('a[href="/p/cli-frameworks/yargs/"]:visible').first().click();
    await expect(page).toHaveURL(/\/p\/cli-frameworks\/yargs\/$/);
    await page.getByRole('button', { name: '中文', exact: true }).click();
    await expect(page.locator('.price-panel .t-zh').filter({ hasText: '不包含 Node.js 21' })).toBeVisible();
    await expect(page.locator('.feature-list .t-zh').filter({ hasText: '18.2 新增 Fish' })).toBeVisible();
    await page.getByRole('button', { name: 'EN', exact: true }).click();
    await expect(page.locator('.price-panel .t-en').filter({ hasText: 'excludes Node.js 21' })).toBeVisible();
    await expect(page.locator('.feature-list .t-en').filter({ hasText: 'does not provide an interactive questionnaire' })).toBeVisible();
  }
});
