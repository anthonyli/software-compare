import {test,expect} from '@playwright/test';
test('terminal file manager comparison retains bilingual limitations and verified mark',async({page},testInfo)=>{
 for(const width of [1280,390]){
  await page.setViewportSize({width,height:900});
  for(const lang of ['zh-CN','en']){
   await page.goto('/c/terminal-file-managers/');
   await page.locator('[data-lang="'+lang+'"]').click();
   const list=page.locator(width===1280?'#matrix':'#card-list');
   for(const id of ['yazi','lf','ranger','nnn','superfile','midnight-commander'])await expect(list.locator('[data-product-id="'+id+'"]')).toBeVisible();
   const mark=list.locator('[data-product-id="superfile"] [data-product-logo="verified"] img');
   await expect(mark.first()).toHaveAttribute('src','/product-logos/superfile.webp');
   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
   for(const [id,zh,en] of [
    ['yazi','已支持内置 SFTP','includes built-in SFTP'],
    ['lf','本地客户端/服务端控制接口','a local client/server control interface'],
    ['ranger','正式 1.9.4 由官网于 2024-11-04 宣布','stable 1.9.4 announced Nov4 2024'],
    ['nnn','远程挂载需要 sshfs/rclone','Remote mounts need sshfs/rclone'],
    ['superfile','移动重名会替换文件并合并目录','a move collision replaces files and merges directories'],
    ['midnight-commander','官方源发行 4.8.33','Official source release 4.8.33']
   ]){
    await page.goto('/p/terminal-file-managers/'+id+'/');
    await page.locator('[data-lang="'+lang+'"]').click();
    await expect(page.locator(lang==='en'?'.t-en':'.t-zh').filter({hasText:lang==='en'?en:zh}).first()).toBeVisible();
    if(id==='superfile')await expect(page.locator('[data-product-logo="verified"] img[src="/product-logos/superfile.webp"]').first()).toBeVisible();
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
   }
  }
 }
 await page.goto('/categories/terminal-file-managers.svg');await expect(page.locator('svg')).toBeVisible();
 await testInfo.attach('terminal-file-managers-cover',{body:await page.screenshot(),contentType:'image/png'});
});
