import {test, expect} from '@playwright/test';

test.use({extraHTTPHeaders:{'CF-Connecting-IP':'192.0.2.79'}});

test('terminal API clients show in both layouts and English preserves version and privacy boundaries', async ({page})=>{
  for (const width of [1280,390]) {
    await page.setViewportSize({width,height:900});
    await page.goto('/c/api-clients/');
    const list = page.locator(width === 1280 ? '#matrix' : '#card-list');
    for (const id of ['posting','xh','httpie-cli']) {
      await expect(list.locator('[data-product-id="'+id+'"]')).toBeVisible();
    }
    await page.locator('[data-lang="en"]').click();
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  }
  await page.goto('/p/api-clients/posting/');
  await expect(page.locator('body')).toContainText('Posting 3 beta');
  await expect(page.locator('body')).toContainText('does not run old Python scripts');
  await page.goto('/p/api-clients/xh/');
  await expect(page.locator('body')).toContainText('xh defaults to HTTP');
  await page.goto('/p/api-clients/httpie-cli/');
  await expect(page.locator('body')).toContainText('custom headers in plaintext');
});
