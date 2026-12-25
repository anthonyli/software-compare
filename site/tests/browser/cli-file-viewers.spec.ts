import {test,expect} from '@playwright/test';
test('CLI file viewers present bilingual content, Git and output boundaries',async({page},testInfo)=>{
 for(const width of [1280,390]){
  await page.setViewportSize({width,height:900});
  for(const lang of ['zh-CN','en']){
   await page.goto('/c/cli-file-viewers/');
   await page.locator('[data-lang="'+lang+'"]').click();
   const list=page.locator(width===1280?'#matrix':'#card-list');
   for(const id of ['bat','eza','lsd','unix-tree'])await expect(list.locator('[data-product-id="'+id+'"]')).toBeVisible();
   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
   for(const [id,zh,en] of [
    ['bat','--sanitize=always 连管道输出一起清理','--sanitize=always also sanitizes piped output'],
    ['eza','no_libgit 发行包不具备相同 Git 能力','no_libgit packages lack equivalent Git capability'],
    ['lsd','--git 仅长列表生效','--git works only in long listings'],
    ['unix-tree','-R 会在深度边界写入 00Tree.html','-R writes 00Tree.html at depth boundaries']
   ]){
    await page.goto('/p/cli-file-viewers/'+id+'/');
    await page.locator('[data-lang="'+lang+'"]').click();
    await expect(page.locator(lang==='en'?'.t-en':'.t-zh').filter({hasText:lang==='en'?en:zh}).first()).toBeVisible();
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
   }
  }
 }
 await page.goto('/categories/cli-file-viewers.svg');await expect(page.locator('svg')).toBeVisible();
 await testInfo.attach('cli-file-viewers-cover',{body:await page.screenshot(),contentType:'image/png'});
});
