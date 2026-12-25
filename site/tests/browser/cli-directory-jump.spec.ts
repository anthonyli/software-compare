import {test,expect} from '@playwright/test';
test('Directory jump tools retain bilingual migration and shell boundaries',async({page},testInfo)=>{
 for(const width of [1280,390]){
  await page.setViewportSize({width,height:900});
  for(const lang of ['zh-CN','en']){
   await page.goto('/c/cli-directory-jump/');
   await page.locator('[data-lang="'+lang+'"]').click();
   const list=page.locator(width===1280?'#matrix':'#card-list');
   for(const id of ['zoxide','z-lua','zsh-z','autojump'])await expect(list.locator('[data-product-id="'+id+'"]')).toBeVisible();
   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
   for(const [id,zh,en] of [
    ['zoxide','自动迁移 db.zo 到明文 db.txt 并移除旧数据库','automatically migrates db.zo to plaintext db.txt and removes the old database'],
    ['z-lua','WSL1 另需 Lua filesystem','WSL1 additionally needs Lua filesystem'],
    ['zsh-z','超时自动记录可能被丢弃','automatic records may be dropped on timeout'],
    ['autojump','jc 优先子目录而非严格限定范围','jc prefers children rather than strictly restricting scope']
   ]){
    await page.goto('/p/cli-directory-jump/'+id+'/');
    await page.locator('[data-lang="'+lang+'"]').click();
    await expect(page.locator(lang==='en'?'.t-en':'.t-zh').filter({hasText:lang==='en'?en:zh}).first()).toBeVisible();
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
   }
  }
 }
 await page.goto('/categories/cli-directory-jump.svg');await expect(page.locator('svg')).toBeVisible();
 await testInfo.attach('cli-directory-jump-cover',{body:await page.screenshot(),contentType:'image/png'});
});
