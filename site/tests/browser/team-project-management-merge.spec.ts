import {test,expect} from '@playwright/test';
test('team project management deployment filter works in desktop matrix and mobile cards',async({page})=>{
 await page.route('**/api/votes?*',r=>r.fulfill({json:{votes:[]}}));
 for(const [width,scope] of [[1280,'#matrix'],[390,'#card-list']] as const){
  await page.setViewportSize({width,height:900});await page.goto('/c/team-project-management/');
  const rows=page.locator(scope+' [data-product-id]');
  await expect(rows).toHaveCount(12);
  if(width===390)await page.locator('[data-drawer-open]').click();
  const menu=page.locator('[data-filter-menu]').filter({has:page.locator('input[name="deployment"]')});
  for(const mode of ['yes','no','']){
    await menu.locator('[data-fmenu-btn]').click();
    await menu.locator('[data-value="'+mode+'"]').click();
    const visible=rows.filter({visible:true});
    await expect(visible).toHaveCount(mode?6:12);
    if(mode)await expect(page.locator(scope+' [data-product-id][data-deployment="'+mode+'"]:visible')).toHaveCount(6);
  }
 }
});
