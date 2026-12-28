import {test,expect} from '@playwright/test';
test('Release tools distinguish actual publication and paid build features',async({page})=>{
 for(const width of [1280,390]){
  await page.setViewportSize({width,height:900});
  for(const lang of ['zh-CN','en']){
   await page.goto('/c/release-management-tools/');
   await page.locator('[data-lang="'+lang+'"]').click();
   await expect(page.locator('[data-release-management-tools-notes]')).toContainText(lang==='en'?'Preview does not guarantee publishing success':'预览不保证真正发布成功',{useInnerText:true});
   const list=page.locator(width===1280?'#matrix':'#card-list');
   for(const id of ['release-please','semantic-release','changesets','goreleaser','release-it','git-cliff'])await expect(list.locator('[data-product-id="'+id+'"]')).toBeVisible();
   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
   for(const [id,zh,en] of [['semantic-release','仍验证 Git 推送权限','still verifies Git push permission'],['goreleaser','独立闭源程序','separate closed-source binary'],['git-cliff','不等于更新包间依赖','not dependency version updates']]){
    await page.goto('/p/release-management-tools/'+id+'/');await page.locator('[data-lang="'+lang+'"]').click();
    await expect(page.locator(lang==='en'?'.t-en':'.t-zh').filter({hasText:lang==='en'?en:zh}).first()).toBeVisible();
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
   }
  }
 }
 await page.goto('/categories/release-management-tools.svg');await expect(page.locator('svg')).toBeVisible();
});
