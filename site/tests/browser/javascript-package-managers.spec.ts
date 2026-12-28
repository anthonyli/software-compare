import {test,expect} from '@playwright/test';
const ids=['npm','pnpm','yarn','bun','deno'];
test('JavaScript package managers show active-locale security boundaries and exact Yarn mark',async({page})=>{
 await page.route('**/api/votes?*',r=>r.fulfill({json:{votes:[]}}));
 for(const [width,scope] of [[1280,'#matrix'],[390,'#card-list']] as const)for(const lang of ['zh-CN','en']){
  await page.setViewportSize({width,height:900});await page.goto('/c/javascript-package-managers/');await page.locator('[data-lang="'+lang+'"]').click();await expect(page.locator('html')).toHaveAttribute('lang',lang);
  const activeNote=page.locator('[data-javascript-package-managers-notes] '+(lang==='zh-CN'?'.t-zh':'.t-en'));await expect(activeNote).toBeVisible();await expect(activeNote).toContainText(lang==='zh-CN'?'安装脚本权限不等于运行时沙箱':'install-script permissions are not a runtime sandbox',{useInnerText:true});
  for(const id of ids){const row=page.locator(scope+' [data-product-id="'+id+'"]');await expect(row).toBeVisible();await expect(row.locator('[data-product-logo="'+(['yarn','bun','pnpm','deno'].includes(id)?'verified':'placeholder')+'"]').first()).toBeVisible();}
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 }
 for(const [id,zh,en] of [['npm','默认阻止未批准','blocks unapproved dependency scripts'],['pnpm','PolyForm Shield 1.0.0','PolyForm Shield 1.0.0'],['yarn','Yarn 6 是预览','Yarn 6 is a preview'],['bun','批准不自动传递','it is not transitive'],['deno','运行时权限模型与安装脚本是不同边界','Runtime permissions and install scripts are separate boundaries']])for(const lang of ['zh-CN','en']){
  await page.goto('/p/javascript-package-managers/'+id+'/');await page.locator('[data-lang="'+lang+'"]').click();await expect(page.locator('html')).toHaveAttribute('lang',lang);
  const activeText=page.locator('main '+(lang==='zh-CN'?'.t-zh':'.t-en')+':visible').filter({hasText:lang==='zh-CN'?zh:en}).first();await expect(activeText).toBeVisible();await expect(activeText).toContainText(lang==='zh-CN'?zh:en,{useInnerText:true});
  const mark=page.locator('.detail-hero [data-product-logo="'+(['yarn','bun','pnpm','deno'].includes(id)?'verified':'placeholder')+'"]').first();await expect(mark).toBeVisible();
  if(id==='yarn'){const img=mark.locator('img');await expect(img).toHaveAttribute('src','/product-logos/yarn.webp');await expect.poll(()=>img.evaluate((el:HTMLImageElement)=>el.complete&&el.naturalWidth>0)).toBe(true);}
 }
});
