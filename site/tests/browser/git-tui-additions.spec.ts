import {test,expect} from '@playwright/test';

test.use({extraHTTPHeaders:{'CF-Connecting-IP':'192.0.2.83'}});
test('terminal git clients preserve roadmap and external workflow boundaries',async({page})=>{
 for(const width of [1280,390]){
  await page.setViewportSize({width,height:900});await page.goto('/c/git-clients/');
  const list=page.locator(width===1280?'#matrix':'#card-list');
  for(const id of ['gitui','tig'])await expect(list.locator('[data-product-id="'+id+'"]')).toBeVisible();
  await page.locator('[data-lang="en"]').click();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 }
 await page.goto('/p/git-clients/gitui/');
 await expect(page.locator('body')).toContainText('interactive rebase on the future 1.0 roadmap');
 await expect(page.locator('body')).toContainText('Git LFS and sparse repositories are unsupported');
 await page.goto('/p/git-clients/tig/');
 await expect(page.locator('body')).toContainText('custom key bindings invoking git rebase -i');
 await expect(page.locator('body')).toContainText('configured external git-mergetool');
});
