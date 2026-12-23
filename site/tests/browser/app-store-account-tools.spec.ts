import { expect, test } from '@playwright/test';

test('iPhone alternatives and the scoped App Storm review work in both languages', async ({page}) => {
  for (const width of [390, 1280]) {
    await page.setViewportSize({ width, height: 860 });
    await page.goto('/c/app-store-account-tools/');
    const list = page.locator(width === 390 ? '#card-list' : '#matrix');
    await page.locator('[data-lang="zh-CN"]').click();
    await expect(list.getByText('iPhone 图形界面', {exact:true}).first()).toBeVisible();
    const guide = page.locator('#iphone-accounts');
    await expect(guide.getByRole('link', {name:'App Storm'})).toHaveAttribute('href', '/p/app-store-account-tools/appstorm/');
    await expect(guide.getByRole('link', {name:'Asspp (xuniv)'})).toHaveAttribute('href', '/p/app-store-account-tools/asspp-xuniv/');
    const japan = guide.locator('[data-japan-marketplace-note]');
    await expect(japan).toContainText('不切换系统 App Store 登录');
    await expect(japan).toContainText('iOS 26.2');
    await expect(japan.getByRole('link', {name:'Apple 日区说明'})).toHaveAttribute('href', 'https://support.apple.com/ja-jp/118110');
    const review = page.locator('#appstorm-privacy');
    await review.locator('summary').click();
    await expect(review.getByText(/未做真机抓包/)).toBeVisible();
    await page.locator('[data-lang="en"]').click();
    await expect(review.getByText(/persistent cookies/)).toBeVisible();
    await expect(japan.getByText(/do not switch the system App Store sign-in/).filter({visible:true})).toBeVisible();
    await expect(japan.getByRole('link', {name:'Apple Japan guidance'})).toHaveAttribute('href', 'https://support.apple.com/ja-jp/118110');

    await expect(list.getByText('Download older versions', {exact:true}).first()).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    await list.getByRole('link', {name:'App Storm', exact:true}).click();
    await expect(page).toHaveURL(/\/p\/app-store-account-tools\/appstorm\//);
    await expect(page.getByText(/Shared IPAs and logs/).first()).toBeVisible();
  }
});
