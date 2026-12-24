import {test,expect} from '@playwright/test';
test('database migrations preserve bilingual license, rollback and transaction boundaries',async({page},testInfo)=>{
 for(const width of [1280,390]){
  await page.setViewportSize({width,height:900});
  for(const lang of ['zh-CN','en']){
   await page.goto('/c/database-migrations/');
   await page.locator('[data-lang="'+lang+'"]').click();
   const list=page.locator(width===1280?'#matrix':'#card-list');
   for(const id of ['flyway','liquibase','atlas-db-migrations','dbmate','goose-db-migrations'])await expect(list.locator('[data-product-id="'+id+'"]')).toBeVisible();
   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
   for(const [id,zh,en] of [
    ['flyway','Teams 起执行手写 undo','Teams+ manually authored undo'],
    ['liquibase','当前版本非 OSI 开源','current version not OSI open source'],
    ['atlas-db-migrations','v1.4.0 Apache 源码实际注册 legacy migrate lint','v1.4.0 Apache source actually registers legacy migrate lint'],
    ['dbmate','会话迁移锁仅 PostgreSQL','Session migration locking PostgreSQL only'],
    ['goose-db-migrations','down 只标记待执行而不改变结构','down only marks pending without schema changes']
   ]){
    await page.goto('/p/database-migrations/'+id+'/');
    await page.locator('[data-lang="'+lang+'"]').click();
    await expect(page.locator(lang==='en'?'.t-en':'.t-zh').filter({hasText:lang==='en'?en:zh}).first()).toBeVisible();
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
   }
  }
 }
 await page.goto('/categories/database-migrations.svg');await expect(page.locator('svg')).toBeVisible();
 await testInfo.attach('database-migrations-cover',{body:await page.screenshot(),contentType:'image/png'});
});
