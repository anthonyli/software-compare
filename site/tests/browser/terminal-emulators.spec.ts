import { expect, test } from '@playwright/test';

test.use({ extraHTTPHeaders: { 'CF-Connecting-IP': '198.51.100.247' } });

test('terminal emulators render distinct, bilingual rows and details on desktop and mobile', async ({ page }) => {
  for (const width of [1280, 390]) {
    await page.setViewportSize({ width, height: 900 });
    for (const [lang, title, freeBsd, windowsNote, kakuNote] of [
      ['zh-CN', '终端模拟器', 'FreeBSD 支持 GTK 图形端', '不是官方 Ghostty 图形终端', '服务费用另计'],
      ['en', 'Terminal emulators', 'FreeBSD supports the GTK GUI', 'not an official Ghostty GUI terminal', 'which may charge separately'],
    ] as const) {
      await page.goto('/c/terminal-emulators/');
      await page.locator(`[data-lang="${lang}"]`).click();
      await expect(page.locator('h1')).toContainText(title);
      const products = page.locator(width === 1280 ? '#matrix' : '#card-list');
      for (const id of ['kaku', 'ghostty', 'wezterm', 'iterm2', 'alacritty', 'kitty', 'rio-terminal', 'tabby-terminal', 'warp-terminal']) {
        await expect(products.locator(`[data-product-id="${id}"]`)).toBeVisible();
      }
      const ghosttyFallback = products.locator('[data-product-id="ghostty"] [data-product-logo="placeholder"]');
      await expect(ghosttyFallback).toBeVisible();
      await expect(ghosttyFallback.locator('svg.product-logo-mark')).toBeVisible();
      await expect(ghosttyFallback.locator('img')).toHaveCount(0);
      const alacrittyLogo = products.locator('[data-product-id="alacritty"] [data-product-logo="verified"] img');
      await expect(alacrittyLogo).toBeVisible();
      await expect(alacrittyLogo).toHaveAttribute('src', '/product-logos/alacritty.webp');
      await expect(products.locator('[data-product-id="ratatui"]')).toHaveCount(0);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);

      await page.goto('/p/terminal-emulators/ghostty/');
      await page.locator(`[data-lang="${lang}"]`).click();
      await expect(page.locator('.detail-hero [data-product-logo="placeholder"]')).toBeVisible();
      await expect(page.getByText(freeBsd, { exact: false }).filter({ visible: true })).toBeVisible();
      await expect(page.getByText(windowsNote, { exact: false }).filter({ visible: true })).toBeVisible();
      const lua = page.locator('.feature-row').nth(3);
      await expect(lua.locator('.feat')).toHaveAttribute('title', lang === 'en' ? 'No' : '不支持');

      await page.goto('/p/terminal-emulators/iterm2/');
      await page.locator(`[data-lang="${lang}"]`).click();
      await expect(page.getByText(lang==='en'?'combined distribution effectively uses GPL v3':'组合发行实际按 GPL v3',{exact:false}).filter({visible:true}).first()).toBeVisible();
      await expect(page.locator('.feature-row').nth(3).getByText('Python API',{exact:false}).filter({visible:true})).toBeVisible();

      await page.goto('/p/terminal-emulators/alacritty/');
      await page.locator(`[data-lang="${lang}"]`).click();
      await expect(page.locator('h1')).toContainText('Alacritty');
      const detailLogo = page.locator('.detail-hero [data-product-logo="verified"] img');
      await expect(detailLogo).toBeVisible();
      await expect(detailLogo).toHaveAttribute('src', '/product-logos/alacritty.webp');
      await expect(page.locator('.feature-row').first().getByText(lang === 'en' ? 'no built-in split panes' : '没有内置分屏', { exact: false }).filter({ visible: true })).toBeVisible();

      await page.goto('/p/terminal-emulators/kitty/');
      await page.locator(`[data-lang="${lang}"]`).click();
      await expect(page.locator('.feature-row').nth(3).locator(lang==='en'?'p .t-en':'p .t-zh').filter({hasText:'kitty.conf'})).toBeVisible();
      await expect(page.getByText(lang==='en'?'no native Windows terminal':'不提供原生 Windows 终端',{exact:false}).filter({visible:true}).first()).toBeVisible();

      await page.goto('/p/terminal-emulators/rio-terminal/');
      await page.locator(`[data-lang="${lang}"]`).click();
      await expect(page.locator('.feature-row').nth(2).locator(lang==='en'?'p .t-en':'p .t-zh').filter({hasText:lang==='en'?'Windows builds require wgpu':'Windows 构建依赖 wgpu'})).toBeVisible();
      await expect(page.locator('.feature-row').nth(3).locator(lang==='en'?'p .t-en':'p .t-zh').filter({hasText:'config.toml'})).toBeVisible();

      await page.goto('/p/terminal-emulators/tabby-terminal/');
      await page.locator(`[data-lang="${lang}"]`).click();
      await expect(page.locator('h1')).toContainText('Tabby');
      await expect(page.locator('.feature-row').first().locator(lang==='en'?'p .t-en':'p .t-zh').filter({hasText:lang==='en'?'serial sessions':'串口会话'})).toBeVisible();
      await expect(page.locator('.feature-row').nth(3).locator(lang==='en'?'p .t-en':'p .t-zh').filter({hasText:'config.yaml'})).toBeVisible();
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);

      await page.goto('/p/terminal-emulators/warp-terminal/');
      await page.locator(`[data-lang="${lang}"]`).click();
      await expect(page.locator('h1')).toContainText('Warp');
      await expect(page.getByText(lang==='en'?'first launch requires an internet connection':'首次启动仍需联网',{exact:false}).filter({visible:true}).first()).toBeVisible();
      await expect(page.locator('.feature-row').nth(3).locator(lang==='en'?'p .t-en':'p .t-zh').filter({hasText:'settings.toml'})).toBeVisible();
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);

      await page.goto('/p/terminal-emulators/kaku/');
      await page.locator(`[data-lang="${lang}"]`).click();
      await expect(page.getByText(kakuNote, { exact: false }).filter({ visible: true })).toBeVisible();
      await expect(page.getByText(lang === 'en' ? 'uploads it to the connected remote host' : '上传到所连接的远程主机', { exact: false }).filter({ visible: true })).toBeVisible();
      await expect(page.locator('.feature-row').first().getByText(lang === 'en' ? 'does not restart those processes' : '恢复历史不会恢复这些进程', { exact: false }).filter({ visible: true })).toBeVisible();
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    }
  }
});
