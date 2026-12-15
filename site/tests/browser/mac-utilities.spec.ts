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

test('Thaw distinguishes the macOS 14 legacy release from current platform prereleases', async ({ page }) => {
  for (const width of [1280, 390]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/p/mac-utilities/thaw/');
    for (const [lang, cls, legacy, prerelease] of [
      ['zh-CN', 'zh', 'macOS 14 可用旧版 1.2.0', 'macOS 15 的 2.2 和 macOS 27 的 3.0 仍是预发行'],
      ['en', 'en', 'macOS 14 can use the legacy 1.2.0 release', 'Thaw 2.2 for macOS 15 and 3.0 for macOS 27 remain prereleases'],
    ]) {
      await page.locator(`[data-lang="${lang}"]`).click();
      const limits = page.locator(`.price-panel > .mt-5 p .t-${cls}`);
      await expect(limits).toBeVisible();
      await expect(limits).toContainText(legacy);
      await expect(limits).toContainText(prerelease);
      const sources = page.locator('.sources-details');
      if (await sources.getAttribute('open') === null) await sources.locator('summary').click();
      await expect(sources.locator('a[href="https://github.com/thaw-app/Thaw/releases/tag/1.2.0"]')).toBeVisible();
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  }
});

test('OnlySwitch separates macOS 27 icon permissions from monitoring', async ({page}) => {
  await page.setViewportSize({width:390,height:844});
  await page.goto('/p/mac-utilities/onlyswitch/');
  await page.locator('[data-lang="zh-CN"]').click();
  await expect(page.getByText('macOS 27 第一次折叠会请求辅助功能授权', {exact:false}).filter({visible:true}).first()).toBeVisible();
  await page.locator('[data-lang="en"]').click();
  await expect(page.getByText('the first collapse requests Accessibility access', {exact:false}).filter({visible:true}).first()).toBeVisible();
  await expect(page.getByText('System Monitor shows CPU, GPU, memory, disk, and network usage', {exact:false}).filter({visible:true}).first()).toBeVisible();
});
