import { expect, test } from '@playwright/test';

test('product search finds familiar short names and separator variants', async ({ page }) => {
  for (const width of [1280, 390]) {
    await page.setViewportSize({ width, height: 850 });
    await page.goto('/');
    await page.locator(width === 1280 ? '[data-lang="zh-CN"]' : '[data-lang="en"]').click();
    const input = page.locator('#site-search-hero');
    const results = input.locator('../..').locator('[data-search-results]');
    for (const [query, href] of [
      ['gpxstudio', '/p/outdoor-navigation/gpx-studio/'],
      ['jetbrainsrider', '/p/mobile-development-ides/jetbrains-rider/'],
      ['obsstudio', '/p/audio-recorders/obs-studio/'],
      ['Tailscale 这个有收录吗', '/p/vpn-clients/tailscale/'],
      ['Orca 有收录？', '/p/ai-agent-workbenches/orca/'],
      ['这个 umami 收录了不', '/p/web-analytics/umami/'],
      ['Is Tailscale listed?', '/p/vpn-clients/tailscale/'],
      ['Does the catalog include Orca?', '/p/ai-agent-workbenches/orca/'],
      ['有收录Wise吗？', '/p/cross-border-transfers/wise/'],
      ['这个有收录wise嘛', '/p/cross-border-transfers/wise/'],
      ['Wise 有收录嘛？', '/p/cross-border-transfers/wise/'],
      ['这个 Wise 收录了嘛？', '/p/cross-border-transfers/wise/'],
      ['VS Code', '/p/code-editors/vscode/'],
    ] as const) {
      await input.fill(query);
      await expect(results.locator(`a[href="${href}"]`)).toBeVisible();
      if (query.includes('Tailscale')) await expect(results.locator('a[href="/p/private-overlay-networks/tailscale/"]')).toBeVisible();
    }
    for (const [query, id] of [['WinDirStat 有收录嘛？', 'windirstat'], ['Is ncdu listed?', 'ncdu']]) {
      await input.fill(query);
      await expect(results.locator(`a[href="/p/disk-space-analyzers/${id}/"]`)).toBeVisible();
      await expect(results.locator(`a[href="/p/cleaners/${id}/"]`)).toHaveCount(0);
    }
    await input.fill('VS Code');
    await expect(results.locator('a').first()).toHaveAttribute('href', '/p/code-editors/vscode/');
    await input.press('Enter');
    await expect(page).toHaveURL(/\/p\/code-editors\/vscode\/$/);
  }
});
