import {test,expect} from '@playwright/test';
test('agent memory category and edition boundaries in Chinese and English',async({page})=>{
 for(const width of [1280,390]){
  await page.setViewportSize({width,height:900});
  await page.goto('/c/agent-memory-frameworks/');
  const list=page.locator(width===1280?'#matrix':'#card-list');
  for(const lang of ['zh-CN','en']){
   await page.locator('[data-lang="'+lang+'"]').click();
   for(const id of ['mem0','zep-cloud','graphiti','cognee','letta','langmem']) await expect(list.locator('[data-product-id="'+id+'"]')).toBeVisible();
   await expect(page.locator('[data-agent-memory-frameworks-notes] a[href="/c/vector-databases/"]')).toBeVisible();
   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  }
 }
 for(const [id,zh,en] of [
    ['mem0','实体索引不等同于时序图谱','an entity index is not a temporal graph'],
    ['zep-cloud','350 字节','350 bytes'],
    ['graphiti','分组不是访问控制','grouping is not access control'],
    ['cognee','不等于每月免费额度','not a recurring monthly allowance'],
    ['letta','删除文件不等于清除 Git 历史','Deleting a file does not erase Git history'],
    ['langmem','命名空间不是 ACL','Namespaces are not ACLs']
 ]){
   await page.goto('/p/agent-memory-frameworks/'+id+'/');
   for(const lang of ['zh-CN','en']){
    await page.locator('[data-lang="'+lang+'"]').click();
    await expect(page.locator(lang==='en'?'.t-en':'.t-zh').filter({hasText:lang==='en'?en:zh}).first()).toBeVisible();
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
   }
 }
});
