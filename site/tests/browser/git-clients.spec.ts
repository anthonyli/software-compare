import { expect, test } from '@playwright/test';

test.use({ extraHTTPHeaders: { 'CF-Connecting-IP': '198.51.100.230' } });

for (const width of [1280, 390]) {
  test(`Git category, details and search at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 850 });
    const entries = [
      ['github-desktop', 'feature-list', '默认浏览器填写并提交', 'submitting it in the default browser'],
      ['fork-git-client', 'price-panel', '长期使用需买许可证', 'long-term use requires a license'],
      ['git-cola', 'feature-list', '不是内置合并编辑器', 'rather than providing a built-in merge editor'],
      ['sourcetree', 'feature-list', '启动外部合并工具', 'launch an external merge tool'],
      ['gitbutler', 'price-panel', '公开满两年后才附加 MIT 授权', 'two years after each version is made available'],
      ['gitkraken-desktop', 'price-panel', '访问私有远端需付费方案', 'Private remotes require a paid plan'],
      ['smartgit', 'price-panel', 'Hobby 适用个人无偿非商业用途', 'Hobby is for unpaid personal non-commercial use'],
      ['tortoisegit', 'feature-list', '片段暂存需开启实验功能', 'Partial staging requires enabling experimental support'],
      ['lazygit', 'feature-list', '不等于在终端内完成审阅', 'not end-to-end review in the terminal'],
      ['sublime-merge', 'price-panel', '持续使用须购买许可证', 'Continued use requires a license'],
    ] as const;
    await page.goto('/');
    const input = page.locator('#site-search-hero');
    await input.fill('GitHub Desktop');
    await expect(input.locator('../..').locator('[data-search-results] a[href="/p/git-clients/github-desktop/"]')).toBeVisible();

    await page.goto('/c/git-clients/');
    await expect(page.locator(width === 1280 ? '#matrix' : '#card-list').locator('[data-product-id]')).toHaveCount(10);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    for (const [id, panel, zh, en] of entries) {
      await page.goto('/c/git-clients/');
      const href = `/p/git-clients/${id}/`;
      await page.locator(`a[href="${href}"]:visible`).first().click();
      await expect(page).toHaveURL(url => url.pathname === href);
      await page.locator('[data-lang="zh-CN"]').click();
      await expect(page.locator(`.${panel} .t-zh`).filter({ hasText: zh })).toBeVisible();
      await page.locator('[data-lang="en"]').click();
      await expect(page.locator(`.${panel} .t-en`).filter({ hasText: en })).toBeVisible();
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    }
  });
}
