import {test,expect} from '@playwright/test';
test.use({extraHTTPHeaders:{'CF-Connecting-IP':'192.0.2.82'}});
test('free transactional mail signup and production approval remain distinct in both layouts',async({page})=>{
 for(const width of [1280,390]){
  await page.setViewportSize({width,height:900});await page.goto('/c/transactional-email/');
  const list=page.locator(width===1280?'#matrix':'#card-list');
  for(const id of ['mailgun','mailtrap-live-sending'])await expect(list.locator('[data-product-id="'+id+'"]')).toBeVisible();
  await page.locator('[data-lang="en"]').click();expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 }
 await page.goto('/p/transactional-email/mailgun/');await expect(page.locator('body')).toContainText('unrestricted cardless production sending is not promised');
 await page.goto('/p/transactional-email/mailtrap-live-sending/');await expect(page.locator('body')).toContainText('shared between sending and receiving');await expect(page.locator('body')).toContainText('a compliance check, possibly a questionnaire');await expect(page.locator('body')).toContainText('Total US$144 billed annually');
});
