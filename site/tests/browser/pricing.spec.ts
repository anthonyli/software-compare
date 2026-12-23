import { test, expect } from '@playwright/test';
import { formatPriceDisplay, formatHeroPrice } from '../../src/lib/display';
import type { Product } from '../../src/lib/load-data';

const free = { plan: 'Free', price: '免费', currency: '', period: '', note: '' };
const paid = { plan: 'Pro', price: '12', currency: 'USD', period: '月', note: '' };
const product = (model: string, prices: unknown[]) => ({ pricing_model: model, prices }) as Product;

for (const locale of ['zh', 'en'] as const) {
  test(`price samples cannot override pricing model (${locale})`, () => {
    const fullyFree = locale === 'zh' ? '完全免费' : 'Free';
    const freemium = locale === 'zh' ? '免费增值' : 'Freemium';
    const unknown = locale === 'zh' ? '价格未知' : 'Price unknown';
    expect(formatPriceDisplay(product('完全免费', [free]), locale).cell).toBe(fullyFree);
    expect(formatPriceDisplay(product('完全免费', []), locale).cell).toBe(fullyFree);
    for (const prices of [[free], [], [free, paid]]) {
      expect(formatPriceDisplay(product('免费增值', prices), locale).cell).toBe(freemium);
    }
    expect(formatHeroPrice(product('免费增值', [free]), locale)).toBe(freemium);
    expect(formatPriceDisplay(product('未知', [free]), locale).cell).toBe(unknown);
    expect(formatPriceDisplay(product('未知', []), locale).cell).toBe(unknown);
    for (const model of ['订阅', '付费']) {
      const d = formatPriceDisplay(product(model, [free]), locale);
      expect(d.cell).not.toBe(fullyFree);
      expect(d.cell).not.toBe(freemium);
      expect(formatPriceDisplay(product(model, [paid]), locale).cell).toContain('12');
    }
    expect(formatPriceDisplay(product('未知', [free, paid]), locale).cell).toBe(freemium);
  });
}

test('UU Remote keeps freemium and displays scoped mainland China iOS subscriptions', async ({ page }) => {
  await page.goto('/c/remote-desktop/');
  const row = page.locator('#matrix [data-product-id="uu-remote"]');
  await expect(row).toContainText('免费增值');
  await expect(row).not.toContainText('完全免费');
  await page.goto('/p/remote-desktop/uu-remote/');
  await expect(page.locator('main')).toContainText('免费增值');
  const main = page.locator('main');
  await expect(main).toContainText('中国大陆 iOS App Store');
  await expect(main.getByRole('row').filter({ hasText: 'VIP（中国大陆 iOS，自动续费）' }).filter({ hasText: '¥24' })).toHaveCount(1);
  await expect(main.getByRole('row').filter({ hasText: 'SVIP（中国大陆 iOS，自动续费）' })).toContainText('¥88');
  await expect(main.getByRole('row').filter({ hasText: 'SVIP 7 天差旅包' })).toContainText('¥30');
  await page.getByRole('button', { name: 'EN', exact: true }).click();
  await expect(main).toContainText('Freemium');
  await expect(main).toContainText('mainland China iOS App Store lists auto-renewing VIP at CNY 24/month and SVIP at CNY 88/month');
  await expect(main.getByRole('row').filter({ hasText: 'VIP (mainland China iOS, auto-renewing)' }).filter({ hasText: '¥24' })).toHaveCount(1);
  await expect(main.getByRole('row').filter({ hasText: 'SVIP (mainland China iOS, auto-renewing)' })).toContainText('¥88');
  await expect(main.getByRole('row').filter({ hasText: 'SVIP 7-day travel pack' })).toContainText('¥30');
});

test('screen recorder detail pages distinguish annual billing, FocuSee 2.x access and Pro links', async ({ page }) => {
  await page.goto('/p/screen-recorders/focusee/');
  const main = page.locator('main');
  await expect(main.getByRole('row').filter({ hasText: 'Standard 年付' })).toContainText('$49.99');
  await expect(main.getByRole('row').filter({ hasText: 'Standard 月付' })).toContainText('$19.99');
  await expect(main.getByRole('row').filter({ hasText: 'Advanced 2.x 买断' })).toContainText('有效期一年');
  await page.goto('/p/screen-recorders/screen-studio/');
  await expect(main.getByRole('row').filter({ hasText: 'Personal 年付' })).toContainText('$108');
  await expect(main.getByRole('row').filter({ hasText: 'Personal 月付' })).toContainText('$29');
  await page.goto('/p/screen-recorders/screenity/');
  await expect(main.getByRole('row').filter({ hasText: 'Screenity Pro' })).toContainText('$120');
  await expect(main).toContainText('保持公开 90 天');
  await page.getByRole('button', { name: 'EN', exact: true }).click();
  await expect(main).toContainText('links remain public for 90 days');
});

test('NoMachine v10 is a subscription despite free client software', async ({ page }) => {
  await page.goto('/c/remote-desktop/');
  const row = page.locator('#matrix [data-product-id="nomachine"]');
  await expect(row).toContainText('$24.50');
  await expect(row).not.toContainText('免费增值');
  await page.goto('/p/remote-desktop/nomachine/');
  const main = page.locator('main');
  await expect(main).toContainText('v10 服务端无长期免费档');
  await expect(main).toContainText('14 天试用');
  await expect(main).toContainText('v9 或更早的免费安装可继续使用');
  await expect(main.getByRole('row').filter({hasText:'NoMachine Personal Edition'})).toContainText('$24.50');
  await page.getByRole('button', {name: 'EN', exact: true}).click();
  await expect(main).toContainText('No permanent free server tier in v10');
  await expect(main).toContainText('Existing free v9 or earlier installations may continue to be used');
  await expect(main).toContainText('requires a separate subscription');
  await expect(main.getByRole('row').filter({hasText:'Enterprise Desktop (starting price)'})).toContainText('$44.50');
});
