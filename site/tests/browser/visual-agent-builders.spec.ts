import {test,expect} from '@playwright/test';
test('visual Agent builder displays bilingual plan, license and governance boundaries',async({page})=>{
 for(const width of [1280,390]){
  await page.setViewportSize({width,height:900});
  for(const lang of ['zh-CN','en']){
   await page.goto('/c/visual-agent-builders/');
   await page.locator('[data-lang="'+lang+'"]').click();
   await expect(page.locator('[data-visual-agent-builders-notes]')).toContainText(lang==='en'?'Flowise was archived':'Flowise 官方仓库 2026-08-13 归档',{useInnerText:true});
   const list=page.locator(width===1280?'#matrix':'#card-list');
   for(const id of ['dify','langflow','fastgpt','coze-studio','ragflow'])await expect(list.locator('[data-product-id="'+id+'"]')).toBeVisible();
   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
   for(const [id,zh,en] of [
    ['dify','200 一次性基础模型 AI credits','200 one-time basic-model credits'],
    ['langflow','授权插件才真正执行角色策略','require an authorization plugin for actual role enforcement'],
    ['fastgpt','国际云账号/数据与中国站隔离','Global and China accounts/data are isolated'],
    ['coze-studio','最后推送 2026-07-29','last public push was 2026-07-29'],
    ['ragflow','self-host 模式共享配置的用户身份','self-host mode shares the configured identity']
   ]){
    await page.goto('/p/visual-agent-builders/'+id+'/');await page.locator('[data-lang="'+lang+'"]').click();
    await expect(page.locator(lang==='en'?'.t-en':'.t-zh').filter({hasText:lang==='en'?en:zh}).first()).toBeVisible();
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
   }
  }
 }
 await page.goto('/categories/visual-agent-builders.svg');await expect(page.locator('svg')).toBeVisible();
});
