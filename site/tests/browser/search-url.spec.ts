import {test,expect} from '@playwright/test';
const queries=[
 ['https://loopvideo.app/','/p/video-editors/loopvideo/'],
 ['umami.is','/p/web-analytics/umami/'],
 ['https://github.com/concord-net/FlClash','/p/proxy-clients/flclash/'],
 ['https://wise.com/','/p/cross-border-transfers/wise/'],
 ['https://www.spaceship.com/','/p/domain-registration/spaceship-domains/'],
 ['https://tailscale.com/','/p/private-overlay-networks/tailscale/']
] as const;
test('pasted official and repository URLs use the same-site catalog in desktop and mobile search',async({page})=>{
 const visited:string[]=[];
 page.on('request',r=>{if(/https?:\/\/(?:www\.)?(?:loopvideo\.app|umami\.is|github\.com|wise\.com|spaceship\.com|tailscale\.com|unlisted-example\.test)(?:\/|$)/i.test(r.url())) visited.push(r.url());});
 for(const width of [1280,390]){
  await page.setViewportSize({width,height:900});await page.goto('/');
  await page.locator(width===1280?'[data-lang="zh-CN"]':'[data-lang="en"]').click();
  const input=page.locator('#site-search-hero');const results=input.locator('../..').locator('[data-search-results]');
  for(const [q,href] of queries){await input.fill(q);await expect(results.locator('a[href="'+href+'"]')).toBeVisible();}
  await expect(results.locator('a[href="/p/vpn-clients/tailscale/"]')).toBeVisible();
  await input.fill('https://unlisted-example.test/');await expect(results).toContainText(width===1280?'没有找到':'No results');
  await expect(results.locator('a')).toHaveCount(0);
  await input.fill('https://loopvideo.app/');await expect(results.locator('a[href="/p/video-editors/loopvideo/"]')).toBeVisible();
  await input.press('Enter');await expect(page).toHaveURL(/\/p\/video-editors\/loopvideo\/$/);
 }
 expect(visited).toEqual([]);
});
test('full results page preserves literal URL identity and returns safe internal links',async({page})=>{
 for(const width of [1280,390]){
  await page.setViewportSize({width,height:850});
  for(const [q,href] of queries){
   await page.goto('/search/?q='+encodeURIComponent(q));const links=page.locator('[data-search-page] a.search-page-hit');
   await expect(page.locator('[data-search-page] a[href="'+href+'"]').first()).toBeVisible();
   expect(await links.evaluateAll(els=>els.every(el=>el.getAttribute('href')?.startsWith('/p/')))).toBe(true);
   if(q.includes('tailscale'))await expect(page.locator('[data-search-page] a[href="/p/vpn-clients/tailscale/"]')).toBeVisible();
  }
  await page.goto('/search/?q='+encodeURIComponent('https://github.com/concord-net/FlClash/issues'));
  await expect(page.locator('[data-search-page]')).toContainText(/没有找到|No results/);
  await expect(page.locator('[data-search-page] a')).toHaveCount(0);
 }
});
