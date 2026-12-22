import { expect, test } from '@playwright/test';

test.use({ extraHTTPHeaders: { 'CF-Connecting-IP': '203.0.113.251' } });

test('RSS readers retain source, extraction, offline and sync boundaries on desktop and mobile', async ({ page }) => {
  for (const width of [1280, 390]) {
    await page.setViewportSize({ width, height: 900 });
    for (const [lang,title,boundary,reddit,reader,fluent,fresh] of [
      ['zh-CN','RSS 阅读器','不比较音乐串流','停止刷新 Reddit 订阅源','Feedbin 托管的服务器','Mercury Parser','需要连接自己的 FreshRSS 实例'],
      ['en','RSS readers','does not compare music streaming','Reddit feeds are no longer refreshed','server hosted by Feedbin','Mercury Parser','needs a connection to your FreshRSS instance'],
    ] as const) {
      const locale = `[data-lang="${lang}"]`;
      await page.goto('/c/rss-readers/');
      await page.locator(locale).click();
      await expect(page.locator('h1')).toContainText(title);
      await expect(page.locator('[data-rss-reader-notes]').getByText(boundary, { exact: false }).filter({ visible: true })).toBeVisible();
      const products = page.locator(width === 1280 ? '#matrix' : '#card-list');
      const expected = ['netnewswire','fluent-reader','freshrss','rss-guard','miniflux','newsflash','capy-reader','newsboat','inoreader','feedly','commafeed','tiny-tiny-rss','newsblur','feedbin','readwise-reader','vienna-rss','feeder-android'];
      await expect(products.locator('[data-product-id]')).toHaveCount(expected.length);
      for (const id of expected) {
        await expect(products.locator(`[data-product-id="${id}"]`)).toBeVisible();
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      await page.goto('/p/rss-readers/rss-guard/');
      await page.locator(locale).click();
      const sync = page.locator('.feature-row').nth(3);
      await expect(sync.locator(lang === 'en' ? 'p .t-en' : 'p .t-zh').filter({ hasText: 'Google Reader API' })).toBeVisible();
      await expect(sync.locator(lang === 'en' ? 'p .t-zh' : 'p .t-en').filter({ hasText: 'Google Reader API' })).toBeHidden();
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      await page.goto('/p/rss-readers/miniflux/');
      await page.locator(locale).click();
      const isEnglish = lang === 'en';
      const visible = isEnglish ? 'p .t-en' : 'p .t-zh';
      const hidden = isEnglish ? 'p .t-zh' : 'p .t-en';
      const offline = page.locator('.feature-row').nth(2);
      await expect(offline.locator(visible)).toContainText(isEnglish ? 'not articles for offline reading' : '不缓存文章供离线阅读');
      await expect(offline.locator(visible)).toBeVisible();
      await expect(offline.locator(hidden)).toBeHidden();
      await expect(page.locator('.feature-row').nth(3).locator(visible)).toContainText(isEnglish ? 'only a subset of the Google Reader API' : '只实现部分 Google Reader API');
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      await page.goto('/p/rss-readers/newsflash/');
      await page.locator(locale).click();
      const newsflashSync = page.locator('.feature-row').nth(3);
      await expect(newsflashSync.locator(visible)).toContainText(isEnglish ? 'Local mode does not sync' : '本机模式不自动跨设备同步');
      await expect(newsflashSync.locator(visible)).toBeVisible();
      await expect(newsflashSync.locator(hidden)).toBeHidden();
      await expect(page.locator('.feature-row').nth(5).locator(visible)).toContainText(isEnglish ? 'not an aggregation server' : '不是聚合服务器');
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      await page.goto('/p/rss-readers/capy-reader/');
      await page.locator(locale).click();
      const capySync = page.locator('.feature-row').nth(3);
      await expect(capySync.locator(visible)).toContainText(isEnglish ? 'native API with token support' : '原生 API，支持 API 令牌');
      await expect(capySync.locator(visible)).toBeVisible();
      await expect(capySync.locator(hidden)).toBeHidden();
      await expect(page.locator('.feature-row').nth(2).locator(visible)).toContainText(isEnglish ? 'Read cached content offline' : '可离线阅读已缓存内容');
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      await page.goto('/p/rss-readers/newsboat/');
      await page.locator(locale).click();
      const boatText = page.locator('.feature-row').nth(4);
      await expect(boatText.locator(visible)).toContainText(isEnglish ? 'does not automatically extract its full text' : '不会自动提取原页正文');
      await expect(boatText.locator(visible)).toBeVisible();
      await expect(boatText.locator(hidden)).toBeHidden();
      await expect(page.locator('.feature-row').nth(3).locator(visible)).toContainText(isEnglish ? 'using an API token' : '支持 API 令牌');
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      for (const [id,notes] of [['netnewswire',[reddit,reader]],['fluent-reader',[fluent]],['freshrss',[fresh]]] as const) {
        await page.goto(`/p/rss-readers/${id}/`);
        await page.locator(locale).click();
        for (const note of notes) await expect(page.getByText(note, { exact:false }).filter({ visible:true }).first()).toBeVisible();
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      }
    }
  }
});

test('RSS detail notes keep public capability clauses and their translations', async ({ page }) => {
  const cases = [
    ['freshrss', [[4, '把匹配正文存到自己的服务器', 'onto your server'],
                 [5, '刷新订阅或提取正文仍会连接来源网站', 'still connects to feed or article sources']]],
    ['rss-guard', [[4, '尝试从原页提取正文', 'retrieve the main text from an original page']]],
    ['miniflux', [[0, '由 Miniflux 服务器获取', 'The Miniflux server fetches RSS, Atom and JSON Feed']]],
    ['newsflash', [[4, '桌面版可尝试提取网页正文', 'extract article text from the original page']]],
    ['inoreader', [[2, '网页端仍需联网', 'The web app still needs an internet connection'],
                   [4, '免费版可手动逐篇尝试加载全文', 'Free users can request extraction one article at a time'],
                   [4, 'Pro 可保留已加载正文', 'Pro retains successfully loaded text']]],
    ['feedly', [[1, '仅网页端可导入和导出 OPML', 'Import and export OPML on the web only'],
                [2, '未确认移动端原生离线阅读', 'does not establish native mobile offline reading']]],
    ['commafeed', [[3, 'Fever 和 Google Reader 兼容接口', 'Fever and Google Reader compatible APIs'],
                   [5, '内嵌 H2', 'embedded H2']]],
    ['tiny-tiny-rss', [[3, '可通过插件启用', 'a plugin can enable Google Reader compatibility'],
                      [4, '启用 Readability 等插件', 'Optional plugins such as Readability']]],
    ['newsblur', [[2, '离线阅读已下载的文章', 'read downloaded stories offline'],
                 [4, 'Premium 及更高套餐提供 Text view', 'Hosted Premium and higher plans include Text view'],
                 [5, 'Docker Compose 自托管', 'self-hosted with Docker Compose']]],
    ['feedbin', [[1, '指定标签的订阅源', 'those with a chosen tag'],
                [2, '第三方客户端能否下载文章取决于客户端', 'depends on the client'],
                [5, '不提供开源安装支持', 'does not support open-source installations']]],
    ['feeder-android', [[3, '仍标记为测试版', 'marked beta'], [4, '在设备上提取正文', 'main text on the device']]],
    ['vienna-rss', [[3, '不会自动跨设备同步', 'do not automatically sync across devices'],
                    [4, '不等于从原网页自动提取正文', 'not automatic extraction from the original page']]],
  ] as const;
  for (const [id, notes] of cases) {
    await page.goto(`/p/rss-readers/${id}/`);
    for (const lang of ['zh-CN', 'en'] as const) {
      await page.locator(`[data-lang="${lang}"]`).click();
      const en = lang === 'en';
      for (const [idx, zh, english] of notes) {
        const row = page.locator('.feature-row').nth(idx);
        const visible = row.locator(en ? 'p .t-en' : 'p .t-zh');
        const hidden = row.locator(en ? 'p .t-zh' : 'p .t-en');
        await expect(visible).toContainText(en ? english : zh);
        await expect(visible).toBeVisible();
        await expect(hidden).toBeHidden();
      }
    }
  }
});

for (const width of [1280, 390]) {
  test(`Reader shows stand-alone annual price and offline limits at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/c/rss-readers/');
    const list = page.locator(width === 1280 ? '#matrix' : '#card-list');
    await expect(list.locator('[data-product-id="readwise-reader"]')).toBeVisible();
    await list.locator('a[href="/p/rss-readers/readwise-reader/"]:visible').first().click();
    for (const [lang, cls, cache] of [
      ['zh-CN', 'zh', 'Feed 默认不缓存'],
      ['en', 'en', 'The Feed is not cached by default'],
    ]) {
      await page.locator(`[data-lang="${lang}"]`).click();
      await expect(page.locator('h1')).toContainText('Readwise Reader');
      await expect(page.locator('body')).toContainText('95.88');
      await expect(page.locator('.feature-row').nth(2).locator(`p .t-${cls}`)).toContainText(cache);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    }
  });
}

test('RSS migration notes distinguish OPML and article-state migration on a narrow screen', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 900 });
  for (const id of ['freshrss', 'tiny-tiny-rss']) {
    await page.goto(`/p/rss-readers/${id}/`);
    const opml = page.locator('.feature-row').nth(1);
    await page.locator('[data-lang="zh-CN"]').click();
    await expect(opml.locator('p .t-zh')).toContainText('访问源数据库');
    await page.locator('[data-lang="en"]').click();
    await expect(opml.locator('p .t-en')).toContainText('read, unread and starred states');
    await expect(opml.locator('p .t-en')).toContainText('access to the source database');
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  }
});
