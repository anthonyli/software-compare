import {test,expect} from '@playwright/test';
test('prompt themes retain bilingual shell and config boundaries',async({page},testInfo)=>{
 for(const width of [1280,390]){
  await page.setViewportSize({width,height:900});
  for(const lang of ['zh-CN','en']){
   await page.goto('/c/shell-prompt-tools/');
   await page.locator('[data-lang="'+lang+'"]').click();
   const list=page.locator(width===1280?'#matrix':'#card-list');
   for(const id of ['starship','oh-my-posh','powerlevel10k','spaceship-prompt'])await expect(list.locator('[data-product-id="'+id+'"]')).toBeVisible();
   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
   for(const [id,zh,en] of [
    ['starship','Bash 需额外 Ble.sh 或 Flyline','Bash needs Ble.sh or Flyline'],
    ['oh-my-posh','使用主题名或远程 URL 时需要网络下载配置','Remote theme name/URL needs network to download config'],
    ['powerlevel10k','支持十分有限','very limited support'],
    ['spaceship-prompt','与域名注册服务 Spaceship 无关','unrelated to Spaceship domain registrar']
   ]){
    await page.goto('/p/shell-prompt-tools/'+id+'/');
    await page.locator('[data-lang="'+lang+'"]').click();
    await expect(page.locator(lang==='en'?'.t-en':'.t-zh').filter({hasText:lang==='en'?en:zh}).first()).toBeVisible();
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
   }
  }
 }
 await page.goto('/categories/shell-prompt-tools.svg');await expect(page.locator('svg')).toBeVisible();
 await testInfo.attach('shell-prompt-tools-cover',{body:await page.screenshot(),contentType:'image/png'});
});
