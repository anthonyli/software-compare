import { expect, test } from '@playwright/test';

const tools = [
  { id: 'simple-analytics', zhPrice: '超过时会邮件联系', enPrice: 'provider emails you', zhFeature: '每步独立计数', enFeature: 'each is counted independently' },
  { id: 'pirsch', zhPrice: '先到为准', enPrice: 'whichever comes first', zhFeature: '最多 8 步', enFeature: 'up to eight steps' }
];

for (const item of tools) {
  test(item.id + ' shows billing and distinct funnel semantics in both languages', async ({ page }) => {
    for (const width of [1280, 390]) {
      await page.setViewportSize({ width, height: 850 });
      await page.goto('/p/web-analytics/' + item.id + '/');
      await page.getByRole('button', { name: '中文', exact: true }).click();
      await expect(page.locator('.price-panel .t-zh').filter({ hasText: item.zhPrice })).toBeVisible();
      await expect(page.locator('.feature-list .t-zh').filter({ hasText: item.zhFeature })).toBeVisible();
      await page.getByRole('button', { name: 'EN', exact: true }).click();
      await expect(page.locator('.price-panel .t-en').filter({ hasText: item.enPrice })).toBeVisible();
      await expect(page.locator('.feature-list .t-en').filter({ hasText: item.enFeature })).toBeVisible();
    }
  });
}
