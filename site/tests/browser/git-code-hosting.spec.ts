import {test,expect} from '@playwright/test';
test('code hosting category preserves bilingual pricing, rights and mirror limitations',async({page},testInfo)=>{
 for(const width of [1280,390]){
  await page.setViewportSize({width,height:900});
  for(const lang of ['zh-CN','en']){
   await page.goto('/c/git-code-hosting/');
   await page.locator('[data-lang="'+lang+'"]').click();
   const list=page.locator(width===1280?'#matrix':'#card-list');
   for(const id of ['github','gitlab','gitea','forgejo','gitee'])await expect(list.locator('[data-product-id="'+id+'"]')).toBeVisible();
   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
   for(const [id,zh,en] of [
    ['github','不是固定分钟或每席额度','not fixed minutes or per seat'],
    ['gitlab','Free MR 审查可选','Free MR approvals optional'],
    ['gitea','不超过 50 用户','small organizations ≤50 users'],
    ['forgejo','LTS v15.0.15','LTS v15.0.15'],
    ['gitee','条款上限不是保证的免费容量','terms upper bound is not a guaranteed free allowance']
   ]){
    await page.goto('/p/git-code-hosting/'+id+'/');
    await page.locator('[data-lang="'+lang+'"]').click();
    await expect(page.locator(lang==='en'?'.t-en':'.t-zh').filter({hasText:lang==='en'?en:zh}).first()).toBeVisible();
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
   }
  }
 }
 await page.goto('/categories/git-code-hosting.svg');await expect(page.locator('svg')).toBeVisible();
 await testInfo.attach('git-code-hosting-cover',{body:await page.screenshot(),contentType:'image/png'});
});
