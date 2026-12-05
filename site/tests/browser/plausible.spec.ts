import { expect, test } from '@playwright/test';

test('Plausible shows the cloud trial and the self-hosted funnel boundary in both languages', async ({ page }) => {
  for (const width of [1280, 390]) {
    await page.setViewportSize({ width, height: 850 });
    await page.goto('/p/web-analytics/plausible/');
    await page.getByRole('button', { name: '中文', exact: true }).click();
    await expect(page.locator('.price-panel .t-zh').filter({ hasText: '30 天免绑卡试用' })).toBeVisible();
    await expect(page.locator('.feature-list .t-zh').filter({ hasText: '自建 CE 不含漏斗' })).toBeVisible();
    await page.getByRole('button', { name: 'EN', exact: true }).click();
    await expect(page.locator('.price-panel .t-en').filter({ hasText: '30-day trial with no credit card required' })).toBeVisible();
    await expect(page.locator('.feature-list .t-en').filter({ hasText: 'not included in self-hosted CE' })).toBeVisible();
  }
});
