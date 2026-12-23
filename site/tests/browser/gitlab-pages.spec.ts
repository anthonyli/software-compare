import {test,expect} from '@playwright/test';
test.use({extraHTTPHeaders:{'CF-Connecting-IP':'192.0.2.184'}});
test('GitLab Pages presents free CI and private-site limits in both languages',async({page})=>{
 for(const width of [1280,390]){
  await page.setViewportSize({width,height:900});
  await page.goto('/c/web-hosting/');
  await expect(page.locator(width===1280?'#matrix':'#card-list').locator('[data-product-id="gitlab-pages"]')).toBeVisible();
  await page.goto('/p/web-hosting/gitlab-pages/');
  for(const lang of ['zh-CN','en']){
   await page.locator('[data-lang="'+lang+'"]').click();const active=lang==='en'?'en':'zh';
   const rows=page.locator('.feature-row');await expect(rows).toHaveCount(6);
   await expect(rows.nth(0).locator('p .t-'+active)).toContainText(lang==='en'?'Free supports member authentication':'Free 可设 Pages 成员身份验证');
   await expect(rows.nth(1).locator('p .t-'+active)).toContainText(lang==='en'?'400 compute minutes':'400 计算分钟');
   await expect(rows.nth(4).locator('p .t-'+active)).toContainText(lang==='en'?'1,000 compute minutes':'1,000 计算分钟');
   await expect(rows.nth(5).locator('p .t-'+active)).toContainText(lang==='en'?'Verification is not charged':'验证不收费');
   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  }
 }
});
