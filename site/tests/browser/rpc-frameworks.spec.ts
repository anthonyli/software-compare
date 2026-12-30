import {test,expect} from '@playwright/test';
test('RPC category displays framework and protocol boundaries',async({page})=>{
 for(const width of [1280,390]){
  await page.setViewportSize({width,height:900});
  await page.goto('/c/rpc-frameworks/');
  const list=page.locator(width===1280?'#matrix':'#card-list');
  for(const lang of ['zh-CN','en']){
   await page.locator('[data-lang="'+lang+'"]').click();
   for(const id of ['grpc','connect-rpc','apache-dubbo','trpc','kitex','apache-brpc'])await expect(list.locator('[data-product-id="'+id+'"]')).toBeVisible();
   await expect(page.locator('[data-rpc-frameworks-notes] a[href="/c/binary-serialization/"]')).toBeVisible();
   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  }
 }
 for(const [id,zh,en] of [['grpc','默认不设置 deadline','No default deadline'],['connect-rpc','服务端显式开启并限制 origin/header','servers explicitly enable it and restrict origins/headers'],['apache-dubbo','HTTP/1 仅 unary','HTTP/1 only supports unary'],['trpc','运行时输入验证','validate inputs at runtime'],['kitex','Thrift payload','Thrift payload'],['apache-brpc','不能把该能力等同标准 gRPC 双向流','not proof of standard gRPC bidi-stream support']]){
  await page.goto('/p/rpc-frameworks/'+id+'/');
  for(const lang of ['zh-CN','en']){
   await page.locator('[data-lang="'+lang+'"]').click();
   await expect(page.locator(lang==='en'?'.t-en':'.t-zh').filter({hasText:lang==='en'?en:zh}).first()).toBeVisible();
   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  }
 }
});
