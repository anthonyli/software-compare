import {test,expect} from '@playwright/test';
test('API clients regional price boundaries render in both languages and layouts',async({page})=>{
 for(const width of [1280,390]){
  await page.setViewportSize({width,height:900});
  for(const lang of ['zh-CN','en']){
   await page.goto('/c/api-clients/');
   await page.locator('[data-lang="'+lang+'"]').click();
   const list=page.locator(width===1280?'#matrix':'#card-list');
   for(const id of ['apifox','apidog','thunder-client','bruno','yaak']) await expect(list.locator('[data-product-id="'+id+'"]')).toBeVisible();
   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
   for(const [id,zh,en] of [
    ['apifox','不限制成员、团队和项目数量','no limits on member, team or project counts'],
    ['apidog','4 人、5 个团队项目、7 天','four users, five team projects, seven-day API history'],
    ['thunder-client','CI/CD 集合运行无次数限制','CI/CD collection runs are unlimited'],
    ['bruno','外部 Git 客户端免费提交、推送、切换分支','free commit, push, branch through terminal or external Git client'],
    ['yaak','没有未来更新或支持','no future updates or support']
   ]){
    await page.goto('/p/api-clients/'+id+'/');
    await page.locator('[data-lang="'+lang+'"]').click();
    await expect(page.locator(lang==='en'?'.t-en':'.t-zh').filter({hasText:lang==='en'?en:zh}).first()).toBeVisible();
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
   }
  }
 }
});
