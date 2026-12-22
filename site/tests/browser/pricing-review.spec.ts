// SPDX-License-Identifier: Apache-2.0
import { expect, test } from '@playwright/test';

test('product price review distinguishes documented dates from missing dates', async ({ page }) => {
  await page.goto('/p/proxy-clients/flclash/');
  const reviewed = page.locator('[data-pricing-review]');
  await expect(reviewed.locator('time')).toHaveAttribute('datetime', '2026-12-22');
  await page.goto('/p/proxy-clients/stash-mac/');
  const undated = page.locator('[data-pricing-review="undated"]');
  await expect(undated).toBeVisible();
  await expect(undated.locator('time')).toHaveCount(0);
});

test('undated pricing entries are listed and link to the corresponding product', async ({ page }) => {
  await page.goto('/data-review/');
  const undated = page.locator('[data-review-queue="undated"]');
  await undated.locator('summary').click();
  const entry = undated.locator('a[href="/p/proxy-clients/stash-mac/"]');
  await expect(entry).toBeVisible();
  await expect(undated.locator('a[href="/p/proxy-clients/flclash/"]')).toHaveCount(0);
  await entry.click();
  await expect(page).toHaveURL(/\/p\/proxy-clients\/stash-mac\/$/);
});
