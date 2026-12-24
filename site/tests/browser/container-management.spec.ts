import {test,expect} from '@playwright/test';
test('container management category, pricing, boundaries and cover are visible',async({page},testInfo)=>{
 for(const width of [1280,390]){
  await page.setViewportSize({width,height:900});
  for(const lang of ['zh-CN','en']){
   await page.goto('/c/container-management/');
   await page.locator('[data-lang="'+lang+'"]').click();
   const list=page.locator(width===1280?'#matrix':'#card-list');
   for(const id of ['portainer','dockge','komodo','dockhand'])await expect(list.locator('[data-product-id="'+id+'"]')).toBeVisible();
   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
   for(const [id,zh,en] of [
    ['portainer','初始密钥有效期一年','each key lasts one year'],
    ['dockge','默认关闭 Console','Console is disabled by default'],
    ['komodo','Podman 仅通过兼容 Docker 命令别名','Podman works only through a Docker command alias'],
    ['dockhand','无员工共同使用且自行运营基础设施的个人经营者','sole operators running their own infrastructure']
   ]){
    await page.goto('/p/container-management/'+id+'/');
    await page.locator('[data-lang="'+lang+'"]').click();
    await expect(page.locator(lang==='en'?'.t-en':'.t-zh').filter({hasText:lang==='en'?en:zh}).first()).toBeVisible();
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
   }
  }
 }
 await page.goto('/categories/container-management.svg');await expect(page.locator('svg')).toBeVisible();
 await testInfo.attach('container-management-cover',{body:await page.screenshot(),contentType:'image/png'});
});
