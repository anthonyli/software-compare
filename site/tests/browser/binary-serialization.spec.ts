import {test,expect} from '@playwright/test';
test('binary serialization category displays schema and runtime boundaries',async({page})=>{
 for(const width of [1280,390]){
  await page.setViewportSize({width,height:900});
  await page.goto('/c/binary-serialization/');
  const list=page.locator(width===1280?'#matrix':'#card-list');
  for(const lang of ['zh-CN','en']){
   await page.locator('[data-lang="'+lang+'"]').click();
   for(const id of ['protobuf','flatbuffers','capn-proto','apache-avro','msgpack-c','apache-thrift'])await expect(list.locator('[data-product-id="'+id+'"]')).toBeVisible();
   await expect(page.locator('[data-binary-serialization-notes] a[href="/c/api-sdk-generators/"]')).toBeVisible();
   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  }
 }
 for(const [id,zh,en] of [['protobuf','C++/Rust 要求精确匹配','C++/Rust require an exact match'],['flatbuffers','FlexBuffers 是独立无模式格式','FlexBuffers is a distinct schema-less format'],['capn-proto','packed 数据通常需要解包','packed data usually needs unpacking'],['apache-avro','代码生成非必需','code generation is optional'],['msgpack-c','不代表规范仓库','not the spec repository'],['apache-thrift','HTTPS/TLS 不因使用 Thrift 自动开启','HTTPS/TLS is not automatic']]){
  await page.goto('/p/binary-serialization/'+id+'/');
  for(const lang of ['zh-CN','en']){
   await page.locator('[data-lang="'+lang+'"]').click();
   await expect(page.locator(lang==='en'?'.t-en':'.t-zh').filter({hasText:lang==='en'?en:zh}).first()).toBeVisible();
   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  }
 }
});
