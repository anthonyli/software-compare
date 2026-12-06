import { test, expect } from '@playwright/test';

test('Mac utilities has a homepage entry and four distinct desktop rows', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto('/');
  await expect(page.locator('a[href="/c/mac-utilities/"]').first()).toBeAttached();
  await page.goto('/c/mac-utilities/');
  await expect(page.locator('h1')).toContainText('Mac 实用工具');
  const table = page.locator('#matrix');
  for (const name of ['AltTab', 'Ice', 'Hidden Bar', 'Stats']) {
    await expect(table.getByRole('link', { name, exact: true })).toBeVisible();
  }
  await page.locator('[data-lang="en"]').click();
  await expect(table.locator('thead')).toContainText('Switch individual windows');
  await table.getByRole('link', { name: 'Hidden Bar', exact: true }).click();
  await expect(page).toHaveURL(/\/p\/mac-utilities\/hidden-bar\/$/);
  await expect(page.getByText(/The App Store build cannot hide icons on macOS 27/).first()).toBeVisible();
});

test('Mac utilities is readable as cards on a phone', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/c/mac-utilities/');
  const cards = page.locator('#card-list');
  await expect(cards).toBeVisible();
  await expect(cards.getByRole('link', { name: 'Stats', exact: true })).toBeVisible();
  await expect(cards.getByRole('link', { name: 'AltTab', exact: true })).toBeVisible();
});
