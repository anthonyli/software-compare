import {test,expect} from '@playwright/test';test.use({extraHTTPHeaders:{'CF-Connecting-IP':'192.0.2.185'}});test('clipboard category covers mobile and English with intact cover',async({page})=>{for(const width of [1280,390]){await page.setViewportSize({width,height:900});await page.goto('/');await page.locator("#topic-office-input").click();const card=page.locator('a.dir-card[href="/c/clipboard-managers/"]');await expect(card).toBeVisible();await card.scrollIntoViewIfNeeded();const cover=card.locator('img');await expect(cover).toBeVisible();await expect.poll(()=>cover.evaluate(img=>img.complete&&img.naturalWidth>0)).toBe(true);await page.goto('/c/clipboard-managers/');for(const id of ['copyq','maccy','ditto'])await expect(page.locator(width===1280?'#matrix':'#card-list').locator(`[data-product-id="${id}"]`)).toBeVisible();await page.locator('[data-lang="en"]').click();await expect(page.locator('body')).toContainText('Clipboard managers');expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);}await page.goto('/p/clipboard-managers/ditto/');await expect(page.locator('body')).toContainText('not full cloud sync');await page.goto('/p/clipboard-managers/maccy/');await expect(page.locator('body')).toContainText('not every password');});

test('paid clipboard comparisons distinguish trials, mobile background limits and cloud sync',async({page})=>{
 for(const width of [1280,390]){
  await page.setViewportSize({width,height:900});await page.goto('/c/clipboard-managers/');
  for(const id of ['paste-app','pastepal'])await expect(page.locator(width===1280?'#matrix':'#card-list').locator(`[data-product-id="${id}"]`)).toBeVisible();
  for(const [id,zh,en] of [['paste-app','至少提前 24 小时','cancel at least 24 hours before expiry'],['pastepal','免费粘贴次数上限未获明确说明','a numeric free paste quota is not explicitly documented']]){
   await page.goto(`/p/clipboard-managers/${id}/`);
   for(const lang of ['zh-CN','en']){
    await page.locator(`[data-lang="${lang}"]`).click();const active=lang==='en'?'en':'zh';
    await expect(page.locator(`.t-${active}`).filter({hasText:lang==='en'?en:zh}).first()).toBeVisible();
    await expect(page.locator('.feature-row')).toHaveCount(7);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
   }
  }
 }
});
