import {test, expect} from '@playwright/test';

test.use({extraHTTPHeaders:{'CF-Connecting-IP':'192.0.2.81'}});

test('system terminals render distinct support boundaries on both layouts', async ({page}) => {
  for (const width of [1280,390]) {
    await page.setViewportSize({width,height:900});
    await page.goto('/c/terminal-emulators/');
    const products = page.locator(width === 1280 ? '#matrix' : '#card-list');
    for (const id of ['windows-terminal','macos-terminal','konsole']) {
      await expect(products.locator('[data-product-id="'+id+'"]')).toBeVisible();
      await expect(products.locator(`[data-product-id="${id}"] [data-product-logo="${id==="konsole"?"verified":"placeholder"}"]`)).toBeVisible();
    }
    await page.locator('[data-lang="en"]').click();
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  }
  await page.goto('/p/terminal-emulators/windows-terminal/');
  await expect(page.locator('body')).toContainText('WARP software rendering');
  await expect(page.locator('body')).toContainText('1.26 is a preview series');
  await page.goto('/p/terminal-emulators/macos-terminal/');
  await expect(page.locator('body')).toContainText('independently running shells in split panes is unverified');
  await page.goto('/p/terminal-emulators/konsole/');
  await expect(page.locator('body')).toContainText('not counted as stable platforms here');
});
