import {test,expect} from '@playwright/test';
// Isolated content-only loopback API identity; no production rate-limit changes.
test.use({extraHTTPHeaders:{'CF-Connecting-IP':'192.0.2.74'}});
test('cycling platforms render in responsive comparisons with English limits',async({page})=>{for(const width of [1280,390]){await page.setViewportSize({width,height:900});await page.goto('/c/cycling-tools/');const list=page.locator(width===1280?'#matrix':'#card-list');for(const id of ['trainerroad','strava'])await expect(list.locator(`[data-product-id="${id}"]`)).toBeVisible();await page.locator('[data-lang="en"]').click();expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);}await page.goto('/p/cycling-tools/trainerroad/');await expect(page.locator('body')).toContainText('There is no free trial');await page.goto('/p/cycling-tools/strava/');await expect(page.locator('body')).toContainText('does not mean direct trainer control');});

test('Intervals.icu distinguishes platform imports from the official AI connector in both languages', async ({page}) => {
  await page.goto('/p/cycling-tools/intervals-icu/');
  const body = page.locator('body');
  await page.locator('[data-lang="zh-CN"]').click();
  await expect(body).toContainText('无需绑卡');
  await expect(body).toContainText('在官方 MCP 中仅显示日期');
  await page.locator('[data-lang="en"]').click();
  await expect(body).toContainText('$4/month');
  await expect(body).toContainText('Strava activities show the date only');
});

test('MyWhoosh distinguishes slot capacity from retention in both languages', async ({page}) => {
  await page.goto('/p/cycling-tools/mywhoosh/');
  const body = page.locator('body');
  await page.locator('[data-lang="zh-CN"]').click();
  await expect(body).toContainText('订阅槽位是固定容量，不按月累积', { useInnerText: true });
  await expect(body).toContainText('不保证长期保留', { useInnerText: true });
  await page.locator('[data-lang="en"]').click();
  await expect(body).toContainText('does not accrue month to month', { useInnerText: true });
  await expect(body).toContainText('long-term retention is not guaranteed', { useInnerText: true });
});
