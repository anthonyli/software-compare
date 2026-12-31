import {test,expect} from '@playwright/test';
const rows=[['cmake','不是首次运行的离线开关','not a first-run offline switch'],['meson','nodownload 禁止下载','nodownload prevents downloads'],['ninja','不等于停止维护','does not mean abandonment'],['bazel','local/configure 仓库规则不会 vendor','local/configure repository rules are excluded'],['xmake','显式启用 package.requires_lock','enabling package.requires_lock explicitly'],['scons','CacheDir 不是独立远程执行集群','CacheDir is not a remote execution cluster']];
test('native build systems differentiate generators and local/remote execution',async({page})=>{
 await page.route('**/api/votes?*',r=>r.fulfill({json:{votes:[]}}));
 for(const [width,scope] of [[1280,'#matrix'],[390,'#card-list']] as const)for(const lang of ['zh-CN','en']){
  await page.setViewportSize({width,height:900});await page.goto('/c/native-build-tools/');await page.locator('[data-lang="'+lang+'"]').click();await expect(page.locator('html')).toHaveAttribute('lang',lang);
  const note=page.locator('[data-native-build-tools-notes] '+(lang==='zh-CN'?'.t-zh':'.t-en'));await expect(note).toBeVisible();await expect(note).toContainText(lang==='zh-CN'?'交叉编译仍依赖相应工具链':'Cross-compilation still needs matching toolchains',{useInnerText:true});
  for(const [id] of rows){const row=page.locator(scope+' [data-product-id="'+id+'"]');await expect(row).toBeVisible();await expect(row.locator('[data-product-logo="'+(['scons','cmake','xmake'].includes(id)?'verified':'placeholder')+'"]').first()).toBeVisible();}
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 }
 for(const [id,zh,en] of rows)for(const lang of ['zh-CN','en']){
  await page.goto('/p/native-build-tools/'+id+'/');await page.locator('[data-lang="'+lang+'"]').click();await expect(page.locator('html')).toHaveAttribute('lang',lang);
  const active=page.locator('main '+(lang==='zh-CN'?'.t-zh':'.t-en')+':visible').filter({hasText:lang==='zh-CN'?zh:en}).first();await expect(active).toBeVisible();await expect(active).toContainText(lang==='zh-CN'?zh:en,{useInnerText:true});
  const badge=page.locator('.detail-hero [data-product-logo="'+(['scons','cmake','xmake'].includes(id)?'verified':'placeholder')+'"]').first();await expect(badge).toBeVisible();
  if(id==='scons'){const img=badge.locator('img');await expect(img).toHaveAttribute('src','/product-logos/scons.webp');await expect.poll(()=>img.evaluate((e:HTMLImageElement)=>e.complete&&e.naturalWidth===60&&e.naturalHeight===58)).toBe(true);}
 }
});
