import {test,expect} from '@playwright/test';
test('SSH client license and access boundaries render in both languages',async({page})=>{
 for(const width of [1280,390]){
  await page.setViewportSize({width,height:900});
  for(const lang of ['zh-CN','en']){
   await page.goto('/c/ssh-clients/');await page.locator('[data-lang="'+lang+'"]').click();
   const list=page.locator(width===1280?'#matrix':'#card-list');
   for(const id of ['termius','electerm','windterm','royal-tsx','openssh'])await expect(list.locator('[data-product-id="'+id+'"]')).toBeVisible();
   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
   for(const [id,zh,en] of [['termius','可退出账号在本机使用','can log out to use locally'],['electerm','外部客户端不能假定继承应用内人工确认','external client cannot assume in-app manual approvals apply'],['windterm','未发布原生 Apple Silicon ARM64','no native Apple Silicon ARM64 release'],['royal-tsx','两个连接标签或窗口限制包含已断开但尚未关闭的标签','two open connection tabs/windows including disconnected tabs until closed'],['openssh','不能将上游最新 10.6p2 宣称为每台电脑的内置版本','upstream 10.6p2 is not the version bundled on every device']]){
    await page.goto('/p/ssh-clients/'+id+'/');await page.locator('[data-lang="'+lang+'"]').click();
    await expect(page.locator('main').getByText(lang==='en'?en:zh,{exact:false}).first()).toBeVisible();
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
   }
  }
 }
});
