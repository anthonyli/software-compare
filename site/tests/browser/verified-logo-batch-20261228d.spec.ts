import {test,expect} from '@playwright/test';
const entries=[
 ['content-management-systems','sanity','webp',96],['content-management-systems','strapi','webp',96],
 ['javascript-package-managers','deno','webp',128],['http-web-servers','traefik-proxy','webp',96],
 ['ci-cd-platforms','woodpecker-ci','webp',96],['ssh-clients','electerm','webp',96],
 ['package-artifact-repositories','pulp','webp',96],['business-intelligence','metabase','webp',96],
 ['pipeline-orchestration','kestra','webp',96],['python-package-managers','pdm','webp',96],
 ['performance-test-tools','locust','png',32],['native-build-tools','cmake','webp',96]
] as const;
for(const [category,id,extension,natural] of entries)test('verified local icon renders in both layouts and detail: '+id,async({page})=>{
 await page.route('**/api/votes?*',r=>r.fulfill({json:{votes:[]}}));
 for(const [width,scope] of [[1280,'#matrix'],[390,'#card-list']] as const){
  await page.setViewportSize({width,height:900});
  await page.goto('/c/'+category+'/');
  const badge=page.locator(scope+' [data-product-id="'+id+'"] [data-product-logo="verified"]').first();
  await badge.scrollIntoViewIfNeeded();await expect(badge).toBeVisible();
  const img=badge.locator('img');await expect(img).toHaveAttribute('src','/product-logos/'+id+'.'+extension);
  await expect.poll(()=>img.evaluate((node:HTMLImageElement)=>node.naturalWidth)).toBe(natural);
  await expect(badge).toHaveAttribute('aria-hidden','true');
 }
 await page.goto('/p/'+category+'/'+id+'/');
 const img=page.locator('.detail-hero [data-product-logo="verified"] img').first();
 await expect(img).toBeVisible();
 await expect(img).toHaveAttribute('src','/product-logos/'+id+'.'+extension);
 await expect.poll(()=>img.evaluate((node:HTMLImageElement)=>node.naturalWidth)).toBe(natural);
});
