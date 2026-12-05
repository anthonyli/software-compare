import { expect, test } from '@playwright/test';

test.use({ extraHTTPHeaders: { 'CF-Connecting-IP': '198.51.100.249' } });

test('wrapper comparison keeps CLI, GUI and licensed distribution separate in both languages and layouts', async ({ page }) => {
  for (const width of [1280, 390]) {
    await page.setViewportSize({ width, height: 900 });
    for (const [lang, title, cli, app, webcatalog, unite] of [
      ['zh-CN', '网页封装桌面应用', '标准构建输出有 GPL 例外', '导出 DMG', '2 个目录应用当作 2 个任意网站', '不允许分享给未授权用户'],
      ['en', 'Website-to-desktop apps', 'standard output exception', 'export a DMG', 'not two arbitrary websites', 'does not permit sharing it with unlicensed users'],
    ] as const) {
      const locale = `[data-lang="${lang}"]`;
      await page.goto('/c/website-to-desktop/');
      await page.locator(locale).click();
      await expect(page.locator('h1')).toContainText(title);
      const products = page.locator(width === 1280 ? '#matrix' : '#card-list');
      await expect(products.locator('[data-product-id]')).toHaveCount(10);
      for (const id of ['pake-cli','pake-app','webcatalog-desktop','unite-pro','pwabuilder','safari-add-to-dock','chrome-install-page-as-app','edge-install-site-as-app','firefox-web-apps','linux-mint-webapp-manager']) {
        await expect(products.locator(`[data-product-id="${id}"]`)).toBeVisible();
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);

      for (const [id, note] of [['pake-cli',cli], ['pake-app',app], ['webcatalog-desktop',webcatalog], ['unite-pro',unite]] as const) {
        await page.goto(`/p/website-to-desktop/${id}/`);
        await page.locator(locale).click();
        await expect(page.getByText(note, { exact: false }).filter({ visible: true })).toBeVisible();
        if (id === 'pake-app') await expect(page.getByText(lang === 'en' ? 'not a standalone installer' : '不是独立安装包', { exact: false }).filter({ visible: true })).toBeVisible();
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      }
    }
  }
});

test('Safari Add to Dock shows local-only scope on desktop and mobile in both languages', async ({ page }) => {
  for (const width of [1280, 390]) {
    await page.setViewportSize({ width, height: 850 });
    await page.goto('/c/website-to-desktop/');
    await page.locator('a[href="/p/website-to-desktop/safari-add-to-dock/"]:visible').first().click();
    await expect(page).toHaveURL(/safari-add-to-dock\/$/);
    await page.getByRole('button', { name: '中文', exact: true }).click();
    await expect(page.locator('.price-panel .t-zh').filter({ hasText: 'macOS Sonoma 14 或更新版本内置' })).toBeVisible();
    await expect(page.locator('.feature-list .t-zh').filter({ hasText: '不是面向第三方分发的安装包' })).toBeVisible();
    await page.getByRole('button', { name: 'EN', exact: true }).click();
    await expect(page.locator('.price-panel .t-en').filter({ hasText: 'macOS Sonoma 14 and later' })).toBeVisible();
    await expect(page.locator('.feature-list .t-en').filter({ hasText: 'not a distributable installer' })).toBeVisible();
  }
});

test('Chrome and Edge web app pages explain offline and migration scope in both languages', async ({ page }) => {
  const entries = [
    ['chrome-install-page-as-app', 'price-panel', '能否离线使用取决于网站', 'Offline behavior depends on the site'],
    ['edge-install-site-as-app', 'feature-list', '不等于移植网站数据', 'does not migrate website data'],
  ] as const;
  for (const width of [1280, 390]) {
    await page.setViewportSize({ width, height: 850 });
    for (const [id, panel, zh, en] of entries) {
      const path = `/p/website-to-desktop/${id}/`;
      await page.goto('/c/website-to-desktop/');
      await page.locator(`a[href="${path}"]:visible`).first().click();
      await expect(page).toHaveURL(url => url.pathname === path);
      await page.getByRole('button', { name: '中文', exact: true }).click();
      await expect(page.locator(`.${panel} .t-zh`).filter({ hasText: zh })).toBeVisible();
      await page.getByRole('button', { name: 'EN', exact: true }).click();
      await expect(page.locator(`.${panel} .t-en`).filter({ hasText: en })).toBeVisible();
    }
  }
});

test('Firefox profile and Mint launcher limits are localized on desktop and mobile', async ({ page }) => {
  const entries = [
    ['firefox-web-apps', '不会单凭独立窗口隔离登录', 'the window itself does not isolate sign-in'],
    ['linux-mint-webapp-manager', '需安装受支持的浏览器', 'Requires a supported installed browser'],
  ] as const;
  for (const width of [1280, 390]) {
    await page.setViewportSize({ width, height: 850 });
    for (const [id, zh, en] of entries) {
      const path = `/p/website-to-desktop/${id}/`;
      await page.goto('/c/website-to-desktop/');
      await page.locator(`a[href="${path}"]:visible`).first().click();
      await expect(page).toHaveURL(url => url.pathname === path);
      await page.getByRole('button', { name: '中文', exact: true }).click();
      await expect(page.locator('.price-panel .t-zh').filter({ hasText: zh })).toBeVisible();
      await page.getByRole('button', { name: 'EN', exact: true }).click();
      await expect(page.locator('.price-panel .t-en').filter({ hasText: en })).toBeVisible();
    }
  }
});
