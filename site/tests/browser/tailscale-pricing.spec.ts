import { expect, test } from '@playwright/test';

test('Tailscale shows signup and tagged-resource billing limits in both languages', async ({ page }) => {
  await page.goto('/p/vpn-clients/tailscale/');
  const body = page.locator('body');
  await page.locator('[data-lang="zh-CN"]').click();
  await expect(body).toContainText('14 天 Enterprise 试用');
  await expect(body).toContainText('尚未执行这类硬上限或自动超额计费');
  await page.locator('[data-lang="en"]').click();
  await expect(body).toContainText('existing devices stay connected');
  await expect(body).toContainText('automatic overage charges are not being enforced');
  await expect(body).toContainText('including vacant seats');
});
