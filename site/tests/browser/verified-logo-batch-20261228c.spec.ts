import {test,expect} from '@playwright/test';
const entries=[["nearby-file-transfer", "kde-connect"], ["self-hosted-wikis", "dokuwiki"], ["database-modeling-tools", "pgmodeler"], ["diagrams-as-code", "plantuml"], ["desktop-gis", "saga-gis"], ["csv-table-tools", "openrefine"], ["self-hosted-project-management", "kanboard"], ["hardware-system-monitors", "btop"], ["javascript-package-managers", "pnpm"], ["desktop-package-managers", "homebrew"], ["terminal-multiplexers", "zellij"], ["localization-management", "weblate"]] as const;
for(const [category,id] of entries)test('third verified logo renders desktop, mobile and detail: '+id,async({page})=>{
 await page.route('**/api/votes?*',route=>route.fulfill({json:{votes:[]}}));
 for(const [width,scope] of [[1280,'#matrix'],[390,'#card-list']] as const){
  await page.setViewportSize({width,height:900});await page.goto('/c/'+category+'/');
  const badge=page.locator(scope+' [data-product-id="'+id+'"] [data-product-logo="verified"]');await badge.scrollIntoViewIfNeeded();await expect(badge).toBeVisible();
  const img=badge.locator('img');await expect(img).toHaveAttribute('src','/product-logos/'+id+'.webp');await expect.poll(()=>img.evaluate((node:HTMLImageElement)=>node.naturalWidth)).toBe(96);await expect(badge).toHaveAttribute('aria-hidden','true');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 }
 await page.goto('/p/'+category+'/'+id+'/');const img=page.locator('.detail-hero [data-product-logo="verified"] img');await expect(img).toBeVisible();await expect.poll(()=>img.evaluate((node:HTMLImageElement)=>node.naturalWidth)).toBe(96);
});
test('third logo batch terms links original and applicable license',async({page})=>{
 await page.goto('/terms/');await page.locator('[data-lang="en"]').click();
 for(const name of ['dokuwiki-editable-source.zip','saga-gis-source.svg.h.txt','kanboard-preferred-source.svg.txt','weblate-GPL.txt'])await expect(page.locator('#icon-licenses a[href="/licenses/product-logos/'+name+'"]')).toBeVisible();
 await expect(page.locator('#icon-licenses .t-en:visible').filter({hasText:'KDE and its logo are trademarks of KDE e.V.'})).toBeVisible();
});
