import { expect, test } from '@playwright/test';

test('argparse shows stdlib and add-on boundaries in both languages', async ({ page }) => {
  for (const width of [1280, 390]) {
    await page.setViewportSize({ width, height: 850 });
    await page.goto('/p/cli-frameworks/argparse/');
    await page.getByRole('button', { name: '中文', exact: true }).click();
    await expect(page.locator('.price-panel .t-zh').filter({ hasText: '随 Python 免费提供' })).toBeVisible();
    await expect(page.locator('.feature-list .t-zh').filter({ hasText: '另行接入 argcomplete' })).toBeVisible();
    await page.getByRole('button', { name: 'EN', exact: true }).click();
    await expect(page.locator('.price-panel .t-en').filter({ hasText: 'Included with Python at no cost' })).toBeVisible();
    await expect(page.locator('.feature-list .t-en').filter({ hasText: 'not shell completion' })).toBeVisible();
  }
});
