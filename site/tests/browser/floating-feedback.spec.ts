import { test, expect } from '@playwright/test';

test('floating contact reuses the footer email and stays hidden across pages after keyboard dismissal', async ({ page }) => {
  await page.goto('/');
  const floating = page.locator('[data-feedback-float]');
  const footerContact = page.locator('[data-private-contact] a');
  const footerEmail = await footerContact.getAttribute('href');
  expect(footerEmail).toMatch(/^mailto:/);
  await expect(floating.getByRole('link', { name: '联系反馈' })).toHaveAttribute('href', footerEmail!);
  await page.locator('[data-lang="en"]').click();
  await expect(floating.getByRole('link', { name: 'Contact & feedback', exact: true })).toBeVisible();
  const close = floating.getByRole('button', { name: 'Hide floating feedback' });
  await close.focus();
  await page.keyboard.press('Enter');
  await expect(floating).toBeHidden();
  await page.reload();
  await expect(floating).toBeHidden();
  await page.goto('/c/browsers/');
  await expect(floating).toBeHidden();
  await expect(footerContact).toBeVisible();
  await expect(footerContact).toHaveAttribute('href', footerEmail!);
});

test('the mobile feedback controls fit on screen and dismiss with storage blocked', async ({ page }) => {
  await page.addInitScript(() => Object.defineProperty(window, 'localStorage', {
    configurable: true,
    get() { throw new DOMException('Storage is unavailable', 'SecurityError'); },
  }));
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto('/c/browsers/');
  const floating = page.locator('[data-feedback-float]');
  await expect(floating).toBeVisible();
  const box = await floating.boundingBox();
  expect(box!.x).toBeGreaterThan(0);
  expect(box!.x + box!.width).toBeLessThan(320);
  expect(box!.y + box!.height).toBeLessThan(640);
  const close = floating.getByRole('button', { name: '关闭悬浮反馈入口' });
  const closeBox = await close.boundingBox();
  expect(closeBox!.width).toBeGreaterThanOrEqual(44);
  expect(closeBox!.height).toBeGreaterThanOrEqual(44);
  await close.click();
  await expect(floating).toBeHidden();
});

test('mobile homepage keeps carousel controls clear and reveals feedback below the fold', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 667 });
  await page.goto('/');
  const floating = page.locator('[data-feedback-float]');
  const pressed = page.locator('[data-scenario] [data-dot][aria-pressed="true"]');
  await expect(pressed).toHaveCount(1);
  await expect(floating).toBeHidden();
  const current = await pressed.getAttribute('data-dot');
  const next = page.locator('[data-scenario] [data-dot="' + (current === '5' ? 4 : 5) + '"]');
  await next.click();
  await expect(next).toHaveAttribute('aria-pressed', 'true');

  await page.locator('#categories h2').scrollIntoViewIfNeeded();
  await expect(floating.getByRole('link', { name: '联系反馈' })).toBeVisible();
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
  await expect(floating).toBeHidden();
});
