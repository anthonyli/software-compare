import {test,expect} from '@playwright/test';
test('package repository category preserves bilingual quotas and network boundaries',async({page},testInfo)=>{
 for(const width of [1280,390]){
  await page.setViewportSize({width,height:900});
  for(const lang of ['zh-CN','en']){
   await page.goto('/c/package-artifact-repositories/');
   await page.locator('[data-lang="'+lang+'"]').click();
   const list=page.locator(width===1280?'#matrix':'#card-list');
   for(const id of ['nexus-repository','jfrog-artifactory','verdaccio','proget','pulp'])await expect(list.locator('[data-product-id="'+id+'"]')).toBeVisible();
   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
   for(const [id,zh,en] of [
    ['nexus-repository','30 个报告日上传失败','30 qualifying reporting days'],
    ['jfrog-artifactory','免费 JCR 不能代替这些仓库','free JCR does not replace these'],
    ['verdaccio','不是完整本地漏洞扫描','not comprehensive local vulnerability scanning'],
    ['proget','不能连接另一 ProGet 实例','cannot connect to or be connected from another ProGet instance'],
    ['pulp','replication 为技术预览','replication is technical preview']
   ]){
    await page.goto('/p/package-artifact-repositories/'+id+'/');
    await page.locator('[data-lang="'+lang+'"]').click();
    await expect(page.locator(lang==='en'?'.t-en':'.t-zh').filter({hasText:lang==='en'?en:zh}).first()).toBeVisible();
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
   }
  }
 }
 await page.goto('/categories/package-artifact-repositories.svg');await expect(page.locator('svg')).toBeVisible();
 await testInfo.attach('package-artifact-repositories-cover',{body:await page.screenshot(),contentType:'image/png'});
});
