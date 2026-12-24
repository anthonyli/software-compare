import {test,expect} from '@playwright/test';
test('terminal sessions preserve bilingual process recovery and remote access limits',async({page},testInfo)=>{
 for(const width of [1280,390]){
  await page.setViewportSize({width,height:900});
  for(const lang of ['zh-CN','en']){
   await page.goto('/c/terminal-multiplexers/');
   await page.locator('[data-lang="'+lang+'"]').click();
   const list=page.locator(width===1280?'#matrix':'#card-list');
   for(const id of ['tmux','zellij','gnu-screen','byobu'])await expect(list.locator('[data-product-id="'+id+'"]')).toBeVisible();
   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
   for(const [id,zh,en] of [
    ['tmux','3.8 已有浮动及模式窗格','3.8 has floating and modal panes'],
    ['zellij','命令默认等待 Enter，不等于恢复原进程内存','restored commands wait for Enter by default, not live process memory recovery'],
    ['gnu-screen','无官方 GitHub 星标统计','no official GitHub star count'],
    ['byobu','不是另一套独立复用引擎','not a separate multiplexer engine']
   ]){
    await page.goto('/p/terminal-multiplexers/'+id+'/');
    await page.locator('[data-lang="'+lang+'"]').click();
    await expect(page.locator(lang==='en'?'.t-en':'.t-zh').filter({hasText:lang==='en'?en:zh}).first()).toBeVisible();
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
   }
  }
 }
 await page.goto('/categories/terminal-multiplexers.svg');await expect(page.locator('svg')).toBeVisible();
 await testInfo.attach('terminal-multiplexers-cover',{body:await page.screenshot(),contentType:'image/png'});
});
