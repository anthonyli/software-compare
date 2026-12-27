import {test,expect} from '@playwright/test';
const rows=[["verdaccio", "package-artifact-repositories", "webp"], ["jekyll", "static-site-generators", "webp"], ["nix-package-manager", "desktop-package-managers", "webp"], ["bun", "javascript-package-managers", "webp"], ["firefly-iii", "personal-budget-tools", "webp"], ["zola", "static-site-generators", "webp"], ["linear", "cloud-team-project-management", "png"], ["jira-cloud", "cloud-team-project-management", "webp"], ["trello", "cloud-team-project-management", "webp"], ["tablecruncher", "csv-table-tools", "png"], ["mullvad", "vpn-clients", "webp"]] as const;
for(const [id,cat,ext] of rows)test('verified mark '+id+' loads on detail and matrix',async({page})=>{
 await page.route('**/api/votes?*',r=>r.fulfill({json:{votes:[]}}));
 await page.goto('/p/'+cat+'/'+id+'/');
 const detail=page.locator('.detail-hero [data-product-logo="verified"] img').first();
 await expect(detail).toHaveAttribute('src','/product-logos/'+id+'.'+ext);
 await expect.poll(()=>detail.evaluate((el:HTMLImageElement)=>el.complete&&el.naturalWidth>0)).toBe(true);
 await page.goto('/c/'+cat+'/');
 const row=page.locator('#matrix [data-product-id="'+id+'"] [data-product-logo="verified"] img').first();
 await expect(row).toHaveAttribute('src','/product-logos/'+id+'.'+ext);
 await expect.poll(()=>row.evaluate((el:HTMLImageElement)=>el.complete&&el.naturalWidth>0)).toBe(true);
});
