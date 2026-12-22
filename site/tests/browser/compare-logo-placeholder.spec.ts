import { readFileSync, readdirSync } from 'node:fs';
import { test, expect, type Locator } from '@playwright/test';

const readJson = (url: URL) => JSON.parse(readFileSync(url, 'utf8'));
const logos = readJson(new URL('../../src/lib/product-logo-sources.json', import.meta.url));
const directory = new URL('../../../categories/', import.meta.url);
const paths = readdirSync(directory).filter(name => name.endsWith('.json') && name !== 'browsers.json');
const categories = ['browsers.json', ...paths].map(name => readJson(new URL(name, directory)) as {
  category_slug: string; products: Array<{ id: string }>;
});
const category = categories.find(row => row.products.some(({ id }) => !Object.hasOwn(logos, id)));
const product = category?.products.find(({ id }) => !Object.hasOwn(logos, id));

test('products without verified artwork reuse the Compare site mark on all layouts', async ({ page }) => {
  test.skip(!category || !product, 'The catalog has no outstanding product artwork');
  await page.route('**/api/votes?*', route => route.fulfill({ json: { votes: [] } }));
  const categoryPath = '/c/' + category!.category_slug + '/';
  const detailPath = '/p/' + category!.category_slug + '/' + product!.id + '/';

  const verify = async (badge: Locator, size: number) => {
    await expect(badge).toBeVisible();
    await expect(badge).toHaveCSS('width', size + 'px');
    await expect(badge).toHaveCSS('background-color', 'rgb(255, 255, 255)');
    await expect(badge).toHaveAttribute('aria-hidden', 'true');
    await expect(badge.locator('img')).toHaveCount(0);
    const mark = badge.locator('svg.product-logo-mark');
    await expect(mark).toBeVisible();
    expect(await mark.locator('g').innerHTML()).toBe(
      await page.locator('.site-header svg.brand-mark g').innerHTML(),
    );
  };

  for (const { width, selector, size } of [
    { width: 1280, selector: '#matrix', size: 24 },
    { width: 390, selector: '#card-list', size: 28 },
  ]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto(categoryPath);
    const entry = page.locator(selector + ' [data-product-id="' + product!.id + '"]');
    const detailLink = entry.locator('a.product-name, a.card-title');
    await expect(detailLink).toBeVisible();
    await expect(detailLink).toHaveAttribute('href', detailPath);
    await verify(entry.locator('[data-product-logo="placeholder"]'), size);
  }

  await page.goto(detailPath);
  await verify(page.locator('.detail-hero [data-product-logo="placeholder"]'), 44);

  await page.goto('/p/browsers/brave/');
  const verified = page.locator('.detail-hero [data-product-logo="verified"]');
  await expect(verified.locator('img')).toHaveAttribute('src', '/product-logos/brave.webp');
  await expect(verified.locator('svg.product-logo-mark')).toHaveCount(0);
});
