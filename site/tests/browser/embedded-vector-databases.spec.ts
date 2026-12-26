import{test,expect}from'@playwright/test';
test('Embedded vector database deployment form, migration and backup notes in both languages',async({page})=>{
 await page.route('**/api/votes?*',r=>r.fulfill({json:{votes:[]}}));
 for(const [width,scope] of [[1280,'#matrix'],[390,'#card-list']] as const)for(const lang of ['zh-CN','en']){
  await page.setViewportSize({width,height:900});await page.goto('/c/vector-databases/');await page.locator('[data-lang="'+lang+'"]').click();
  await expect(page.locator('[data-vector-database-notes] a[href="https://duckdb.org/docs/current/core_extensions/vss"]')).toBeVisible();
  for(const [id,zh,en] of [['sqlite-vec','数据库扩展','DB extension'],['lancedb','嵌入式库','Embedded library'],['pinecone','托管服务','Managed'],['qdrant','独立服务','Server'],['milvus','服务 / 嵌入','Server / embedded']]){
   const row=page.locator(scope+' [data-product-id="'+id+'"]');await expect(row.locator('.feat-deployment')).toContainText(lang==='zh-CN'?zh:en);
  }
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  for(const [id,zh,en] of [['sqlite-vec','公开问题 #297','Open report #297'],['lancedb','历史版本不等于独立备份','History is not an independent backup']]){
   await page.goto('/p/vector-databases/'+id+'/');await expect(page.locator('main')).toContainText(lang==='zh-CN'?zh:en);
   await expect(page.locator('.detail-hero [data-product-logo="placeholder"]')).toBeVisible();expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  }
 }
});
