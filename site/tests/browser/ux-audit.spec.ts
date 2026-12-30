import { test, expect } from '@playwright/test';

test.use({ extraHTTPHeaders: { 'CF-Connecting-IP': '192.0.2.41' } });

test('English catalog keeps reviewed wording without a Chinese-original badge', async ({ page }) => {
  await page.goto('/p/password-managers/1password/');
  await page.locator('[data-lang="en"]').click();
  const panel = page.locator('.price-panel');
  await expect(panel).not.toContainText('yearpromotion');
  await expect(panel).not.toContainText('first yearpromotion');
  await expect(panel).toContainText('Individual (first year promotion, annual, equivalent to)');
  await expect(panel).toContainText('$2.99/mo');
  await expect(panel).toContainText('无长期免费计划，仅 14 天试用');
  await expect(page.locator('.hero-price')).toContainText('first year promotion');
  await expect(page.locator('.hero-price')).toContainText('$2.99/mo');
  await expect(page.locator('.detail-hero p').first()).toContainText('full-featured commercial password manager');
  await expect(page.locator('.zh-original-label')).toHaveCount(0);
  await expect(page.locator('body')).not.toContainText('Chinese original');

  await page.goto('/p/password-managers/bitwarden/');
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  const bitwarden = page.locator('.price-panel');
  await expect(bitwarden).toContainText('$19.80/yr');
  await expect(page.locator('.detail-hero p').first()).toContainText('open-source cross-platform password manager');
  await expect(page.locator('.zh-original-label')).toHaveCount(0);
  await expect(page.locator('body')).not.toContainText('Chinese original');
  await expect(bitwarden.locator('.price-table')).not.toContainText('yearpromotion');
});

test('sticky header is opaque and search no-results stays above the page', async ({ page }) => {
  await page.setViewportSize({ width: 1100, height: 800 });
  await page.goto('/p/password-managers/1password/');
  await page.locator('[data-lang="en"]').click();
  await page.evaluate(() => window.scrollTo(0, 520));
  const header = page.locator('.site-header');
  const background = await header.evaluate((el) => getComputedStyle(el).backgroundColor);
  expect(background).toBe('rgb(243, 244, 246)');
  const search = page.locator('#site-search-header');
  const box = await search.boundingBox();
  const top = await page.evaluate(({ x, y }) => document.elementFromPoint(x, y)?.closest('#site-search-header, .feature-row, .price-panel')?.id || document.elementFromPoint(x, y)?.className, {
    x: box!.x + box!.width / 2,
    y: box!.y + box!.height / 2,
  });
  expect(String(top)).toContain('site-search-header');
  await search.fill('xqzzywtnomatch123');
  const empty = page.locator('#site-search-header-list');
  await expect(empty).toContainText('No results');
  const panelBox = await empty.boundingBox();
  const hit = await page.evaluate(({ x, y }) => {
    const el = document.elementFromPoint(x, y);
    return el?.closest('[data-search-results]') != null;
  }, { x: panelBox!.x + 24, y: panelBox!.y + 16 });
  expect(hit).toBe(true);
});

test('narrow hero shows one full title through a scene change', async ({ page }) => {
  await page.setViewportSize({ width: 575, height: 900 });
  await page.clock.install({ time: new Date('2026-01-01T00:00:00Z') });
  await page.clock.pauseAt(new Date('2026-01-01T00:00:01Z'));
  await page.goto('/');
  await page.clock.runFor(1600);
  const root = page.locator('[data-scenario]');
  await page.locator('[data-lang="en"]').click();
  const current = await root.locator('[data-dot][aria-pressed="true"]').getAttribute('data-dot');
  const next = current === '2' ? '4' : '2';
  await root.locator(`[data-dot="${next}"]`).click({ force: true });
  await page.clock.runFor(420);
  const title = root.locator('[data-position="active"] .scene-copy h2');
  await expect(title).toBeVisible();
  const box = await title.boundingBox();
  const stage = await root.boundingBox();
  expect(box!.height).toBeGreaterThan(28);
  expect(box!.y).toBeGreaterThanOrEqual(stage!.y);
  expect(box!.y + box!.height).toBeLessThanOrEqual(stage!.y + stage!.height);
  await expect(root.locator('[data-position="outgoing"] .scene-copy')).toHaveCSS('visibility', 'hidden');
  const text = (await title.innerText()).replace(/\s+/g, ' ');
  expect(text).not.toMatch(/Captureur|quign-in/);
  expect(text.split(' ').length).toBeGreaterThan(1);
  await page.clock.runFor(1200);
  await expect(root).toHaveAttribute('data-transitioning', 'false');
  await expect(root.locator('[data-position="active"]')).toHaveCount(1);
  await root.locator('[data-shuffle]').click({ force: true });
  await page.clock.runFor(400);
  await expect(root.locator('[data-position="active"] .scene-copy h2')).toBeVisible();
  await expect(root.locator('[data-position="outgoing"] .scene-copy')).toHaveCSS('visibility', 'hidden');
});

test('comparison headers stay whole words and narrow pages default to cards', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto('/c/note-taking/');
  await page.locator('[data-lang="en"]').click();
  const headers = await page.locator('#matrix th.feat-h').allInnerTexts();
  for (const header of headers) {
    expect(header).not.toMatch(/Markdow\s+n|Emergenc\s+y|encryptio\s+n|Plugir/);
    for (const line of header.split('\n')) expect(line.trim().length).toBeGreaterThan(1);
  }
  await page.evaluate(() => localStorage.setItem('compare-view', 'table'));
  await page.setViewportSize({ width: 390, height: 800 });
  await page.goto('/c/note-taking/');
  await expect(page.locator('#card-list')).toBeVisible();
  await expect(page.locator('#matrix')).toBeHidden();
});

test('English chrome drops Chinese monograms and brand subtitle', async ({ page }) => {
  await page.goto('/');
  await page.locator('[data-lang="en"]').click();
  await expect(page.locator('.brand').first()).toHaveAttribute('aria-label', 'Compare');
  await expect(page.locator('.brand-zh').first()).toBeHidden();
  await page.locator('[data-cat-btn]').click();
  const menu = page.locator('[data-cat-panel]');
  const visible = await menu.evaluate((el) => (el as HTMLElement).innerText);
  expect(visible).toContain('Domains, web hosting & cloud services');
  expect(visible).not.toContain('邮');
  expect(visible).not.toContain('事务邮件');
  await expect(page.locator('.scenario-top a')).toHaveCSS('color', 'rgb(21, 22, 21)');
  const zhLang = await page.locator('.lang-btn[data-lang="zh-CN"]').boundingBox();
  const github = await page.locator('.header-github').boundingBox();
  const agent = await page.locator('.header-agent').boundingBox();
  const categories = await page.locator('[data-cat-btn]').boundingBox();
  expect(zhLang!.height).toBeLessThan(36);
  expect(github!.width).toBeLessThan(36);
  expect(github!.height).toBeLessThan(36);
  expect(agent!.height).toBeLessThan(40);
  expect(categories!.height).toBeLessThan(40);
  const shuffle = page.locator('[data-shuffle]');
  const target = await shuffle.boundingBox();
  expect(target!.height).toBeGreaterThanOrEqual(44);
  await expect(shuffle).toContainText('Surprise me');
});

test('search can open a full results page and legal apostrophes stay intact', async ({ page }) => {
  await page.goto('/');
  await page.locator('[data-lang="en"]').click();
  const input = page.locator('#site-search-hero');
  await input.fill('bitwarden');
  const results = page.locator('#site-search-hero-list');
  await expect(results.locator('a').first()).toHaveAttribute('href', /\/p\/password-managers\/bitwarden\/$/);
  await results.locator('.search-all').click();
  await expect(page).toHaveURL(/\/search\/\?q=bitwarden$/);
  await expect(page.locator('h1')).toContainText('Search results');
  await expect(page.locator('.search-page-hit').first()).toHaveAttribute('href', /bitwarden/);
  await page.goto('/privacy/');
  const notice = await page.locator('main').innerText();
  expect(notice).toContain("client's own data notice");
  expect(notice).toContain("provider's description");
  expect(notice).not.toMatch(/'\s+s\b/);
  await page.goto('/terms/');
  expect(await page.locator('main').innerText()).toContain("sender's and recipient's");
  await page.goto('/ai-agent/');
  expect(await page.locator('main').innerText()).toContain("vendor's website");
});

test('comparison view still switches when browser storage is blocked', async ({ page }) => {
  await page.addInitScript(() => {
    const proto = Storage.prototype;
    const getItem = proto.getItem;
    const setItem = proto.setItem;
    const viewKey = (key: string) => key === 'compare-view' || key === 'compare-view-narrow';
    proto.getItem = function (key) {
      if (viewKey(key)) throw new DOMException('Blocked in this test', 'SecurityError');
      return getItem.call(this, key);
    };
    proto.setItem = function (key, value) {
      if (viewKey(key)) throw new DOMException('Blocked in this test', 'SecurityError');
      return setItem.call(this, key, value);
    };
  });
  await page.setViewportSize({ width: 390, height: 800 });
  await page.goto('/c/note-taking/');
  const doc = page.locator('html');
  const table = page.locator('[data-view="table"]');
  const cards = page.locator('[data-view="cards"]');
  await expect(doc).toHaveAttribute('data-compare-view', 'cards');
  await table.click();
  await expect(doc).toHaveAttribute('data-compare-view', 'table');
  await expect(table).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('#matrix')).toBeVisible();
  await page.setViewportSize({ width: 1280, height: 900 });
  await expect(doc).toHaveAttribute('data-compare-view', 'table');
  await cards.click();
  await expect(doc).toHaveAttribute('data-compare-view', 'cards');
  await page.setViewportSize({ width: 390, height: 800 });
  await expect(doc).toHaveAttribute('data-compare-view', 'table');
  await page.setViewportSize({ width: 1280, height: 900 });
  await expect(doc).toHaveAttribute('data-compare-view', 'cards');
});
