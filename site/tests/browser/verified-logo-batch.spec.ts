import {test,expect} from '@playwright/test';
const groups: [string,string[]][]=[["python-unit-testing", ["pytest"]], ["agent-development-frameworks", ["llamaindex"]], ["realtime-voice-agents", ["pipecat"]], ["terminal-multiplexers", ["tmux"]], ["shell-interpreters", ["gnu-bash"]], ["identity-platforms", ["zitadel"]], ["static-site-generators", ["hexo"]], ["software-vulnerability-scanners", ["grype", "trivy"]]];
test('nine exact product marks load locally on desktop, mobile and details',async({page})=>{
 await page.route('**/api/votes?*',r=>r.fulfill({json:{votes:[]}}));
 const verify=async(badge: ReturnType<typeof page.locator>,id:string)=>{
  await expect(badge).toBeVisible();
  const img=badge.locator('img');
  await img.scrollIntoViewIfNeeded();
  await expect(img).toHaveAttribute('src','/product-logos/'+id+'.webp');
  await expect(img).toHaveAttribute('alt','');
  await expect.poll(()=>img.evaluate((e:HTMLImageElement)=>e.complete&&e.naturalWidth>0&&e.naturalWidth<=96&&e.naturalHeight<=96)).toBe(true);
 };
 for(const [width,scope] of [[1280,'#matrix'],[390,'#card-list']] as const){
  await page.setViewportSize({width,height:900});
  for(const [cat,ids] of groups){
   await page.goto('/c/'+cat+'/');
   for(const id of ids)await verify(page.locator(scope+' [data-product-id="'+id+'"] [data-product-logo="verified"]'),id);
   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),cat).toBe(true);
  }
 }
 for(const [cat,ids] of groups)for(const id of ids){
  await page.goto('/p/'+cat+'/'+id+'/');
  await verify(page.locator('.detail-hero [data-product-logo="verified"]'),id);
 }
});
