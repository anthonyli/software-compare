import { test, expect } from '@playwright/test';

const issues = 'https://github.com/anthonyli/software-compare/issues';

test('desktop feedback is a round shortcut and reveals actions on hover without shifting the icon', async ({ page }) => {
  await page.goto('/');
  const floating = page.locator('[data-feedback-float]');
  const icon = floating.getByRole('link', { name: '查看公开反馈' });
  const actions = floating.locator('[data-feedback-actions]');
  await expect(icon).toHaveAttribute('href', issues);
  await expect(actions).toBeHidden();
  const before = await floating.boundingBox();
  const iconBefore = await icon.boundingBox();
  expect(before!.width).toEqual(before!.height);
  expect(before!.width).toBeGreaterThanOrEqual(44);

  await icon.hover();
  await expect(actions.getByRole('link', { name: '联系反馈' })).toHaveAttribute('href', issues);
  await expect(actions.getByRole('button', { name: '关闭悬浮反馈入口' })).toBeVisible();
  expect((await icon.boundingBox())!.x).toEqual(iconBefore!.x);
  await actions.hover();
  await expect(actions).toBeVisible();
  await page.mouse.move(1, 1);
  await expect(actions).toBeHidden();
});

test('keyboard focus reveals bilingual public feedback and dismissal persists without changing footer contact', async ({ page }) => {
  await page.goto('/');
  const floating = page.locator('[data-feedback-float]');
  const footerContact = page.locator('[data-private-contact] a');
  const footerEmail = await footerContact.getAttribute('href');
  expect(footerEmail).toMatch(/^mailto:/);
  await page.locator('[data-lang="en"]').click();
  await page.mouse.move(1, 1);
  const icon = floating.getByRole('link', { name: 'View public feedback' });
  await icon.focus();
  await expect(floating.getByRole('link', { name: 'Contact & feedback', exact: true })).toBeVisible();
  const close = floating.getByRole('button', { name: 'Hide floating feedback' });
  await page.keyboard.press('Tab');
  await expect(floating.getByRole('link', { name: 'Contact & feedback', exact: true })).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(close).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(floating).toBeHidden();
  await page.reload();
  await expect(floating).toBeHidden();
  await page.goto('/c/browsers/');
  await expect(floating).toBeHidden();
  await expect(footerContact).toBeVisible();
  await expect(footerContact).toHaveAttribute('href', footerEmail!);
});

test.describe('touch feedback', () => {
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 320, height: 640 } });

  test('tap reveals actions and the link navigates to GitHub Issues', async ({ page }) => {
    await page.route(issues, route => route.fulfill({ body: 'Mock public issues' }));
    await page.goto('/c/browsers/');
    const floating = page.locator('[data-feedback-float]');
    const toggle = floating.getByRole('button', { name: '反馈选项' });
    const actions = floating.locator('[data-feedback-actions]');
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
    await expect(actions).toBeHidden();
    await toggle.tap();
    await expect(toggle).toHaveAttribute('aria-expanded', 'true');
    const box = await floating.boundingBox();
    expect(box!.x).toBeGreaterThan(0);
    expect(box!.x + box!.width).toBeLessThan(320);
    expect(box!.y + box!.height).toBeLessThan(640);
    const closeBox = await floating.getByRole('button', { name: '关闭悬浮反馈入口' }).boundingBox();
    expect(closeBox!.width).toBeGreaterThanOrEqual(44);
    expect(closeBox!.height).toBeGreaterThanOrEqual(44);
    await toggle.tap();
    await expect(actions).toBeHidden();
    await toggle.tap();
    await actions.getByRole('link', { name: '联系反馈' }).tap();
    await expect(page).toHaveURL(issues);
  });

  test('touch dismissal works with browser storage blocked', async ({ page }) => {
    await page.addInitScript(() => Object.defineProperty(window, 'localStorage', {
      configurable: true,
      get() { throw new DOMException('Storage is unavailable', 'SecurityError'); },
    }));
    await page.goto('/c/browsers/');
    const floating = page.locator('[data-feedback-float]');
    await floating.getByRole('button', { name: '反馈选项' }).tap();
    await floating.getByRole('button', { name: '关闭悬浮反馈入口' }).tap();
    await expect(floating).toBeHidden();
  });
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
  await expect(floating.getByRole('link', { name: '查看公开反馈' })).toBeVisible();
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
  await expect(floating).toBeHidden();
});
