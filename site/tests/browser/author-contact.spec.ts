// SPDX-License-Identifier: Apache-2.0
import { test, expect } from '@playwright/test';

const contact = '[data-sangmu-open="compare"]';
const issues = 'https://github.com/anthonyli/software-compare/issues';

test.beforeEach(async ({ page }) => {
  await page.route('**/chat.js', route => route.abort());
});

test('the author, private email and public issue tracker remain distinct without the chat script', async ({ page }) => {
  await page.goto('/c/browsers/');
  await expect(page.locator('[data-feedback-float]')).toHaveCount(0);
  await expect(page.locator('[data-public-feedback] a')).toHaveAttribute('href', issues);
  const email = await page.locator('[data-private-contact] a').getAttribute('href');
  expect(email).toMatch(/^mailto:/);
  for (const [lang, name] of [['zh-CN', '联系作者'], ['en', 'Contact the author']]) {
    await page.locator(`[data-lang="${lang}"]`).click();
    for (const section of ['header', 'footer']) {
      const entry = page.locator(`${section} ${contact}`);
      await expect(entry).toHaveAccessibleName(name);
      await expect(entry).toHaveAttribute('href', email!);
      await expect(entry).toHaveAttribute('aria-haspopup', 'dialog');
      await entry.focus();
      await expect(entry).toBeFocused();
    }
  }
});

test('the bilingual header stays on screen with the unread indicator at phone and tablet widths', async ({ page }) => {
  await page.goto('/');
  const entry = page.locator(`header ${contact}`);
  for (const width of [320, 375, 390, 540, 640, 768, 921, 1280]) {
    await page.setViewportSize({ width, height: 800 });
    for (const lang of ['zh-CN', 'en']) {
      await page.locator(`[data-lang="${lang}"]`).click();
      await expect(entry).toHaveAccessibleName(lang === 'en' ? 'Contact the author' : '联系作者');
      const before = await entry.boundingBox();
      await entry.evaluate(link => link.toggleAttribute('data-unread', true));
      expect(await entry.boundingBox()).toEqual(before);
      await expect(entry).toBeInViewport({ ratio: 1 });
      const brand = await page.locator('header .brand-mark').boundingBox();
      const tools = await page.locator('.header-tools').boundingBox();
      expect(brand!.x + brand!.width).toBeLessThanOrEqual(tools!.x);
      expect(tools!.x + tools!.width).toBeLessThanOrEqual(width);
      await entry.evaluate(link => link.removeAttribute('data-unread'));
    }
  }
});

test('the mobile contact shortcut leaves the home carousel operable', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 667 });
  await page.goto('/');
  const shortcut = page.locator(`header ${contact}`);
  await expect(shortcut).toBeVisible();
  const pressed = page.locator('[data-scenario] [data-dot][aria-pressed="true"]');
  await expect(pressed).toHaveCount(1);
  const current = await pressed.getAttribute('data-dot');
  const next = page.locator('[data-scenario] [data-dot="' + (current === '5' ? 4 : 5) + '"]');
  await next.click();
  await expect(next).toHaveAttribute('aria-pressed', 'true');
  await page.locator('#categories h2').scrollIntoViewIfNeeded();
  await expect(shortcut).toBeInViewport();
});
