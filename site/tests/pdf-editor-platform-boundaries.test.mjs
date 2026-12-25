// SPDX-License-Identifier: Apache-2.0
import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createHash} from 'node:crypto';
const read=p=>JSON.parse(fs.readFileSync(new URL('../../'+p,import.meta.url),'utf8'));
const data=read('categories/pdf-tools.json'), en=read('site/src/i18n/pdf-tools-en.json'), logos=read('site/src/lib/product-logo-sources.json');
const get=id=>data.products.find(p=>p.id===id);
test('four PDF products distinguish device scope, standard prices, and free limitations',()=>{
 const a=get('pdf-expert'),b=get('pdf-xchange-editor'),c=get('updf'),d=get('apple-preview');
 for(const p of [a,b,c,d]){
  assert.equal(data.products.filter(q=>q.id===p.id).length,1);
  assert.deepEqual(Object.keys(p.features),data.features.map(x=>x.key));
  assert.equal(p.open_source,false);
  for(const z of [p.summary,p.price_summary,p.free_tier_limits,...p.prices.map(q=>q.note),...Object.values(p.features).map(x=>x.note)]){
   assert.equal(typeof en[z],'string',z);
   assert.doesNotMatch(en[z],/[\u4e00-\u9fff]/);
  }
 }
 assert.deepEqual(a.prices.map(p=>p.price),['免费','49.99','79.99','139.99']);
 assert.match(a.free_tier_limits,/Mac 免费打开、阅读、打印/);
 assert.match(a.free_tier_limits,/Web 不提供原文\/页编辑、签名、填表/);
 assert.match(a.free_tier_limits,/提前至少 24 小时取消/);
 assert.match(a.free_tier_limits,/OpenAI 与 Google Vertex AI/);
 assert.deepEqual(b.prices.map(p=>p.price),['免费','62','79']);
 assert.match(b.free_tier_limits,/私人和商用/);assert.match(b.free_tier_limits,/Printer Lite 免费版非商用/);
 assert.match(b.free_tier_limits,/高级 OCR 首次安装后试用 14 天/);
 assert.equal(b.features.ocr.value,'partial');assert.equal(b.features.edit_text.value,'paid');
 assert.deepEqual(c.prices.map(p=>p.price),['免费','64.99','94.99']);
 assert.match(c.free_tier_limits,/OCR 共 5 次，转换 2 文件\/天/);
 assert.match(c.free_tier_limits,/5 次且不重置/);
 assert.match(c.free_tier_limits,/Intel\/Mac App Store 版无/);
 assert.match(c.free_tier_limits,/不含永久 AI/);
 assert.equal(d.features.edit_text.value,'no');
 assert.match(d.free_tier_limits,/Live Text 图像取字不等于/);
 assert.match(d.free_tier_limits,/手写签名不等于证书数字签名/);
});
test('two media-kit product marks are independent local assets',()=>{
 for(const [id,sha] of [
  ['pdf-expert','a44ad5ff300e32d1ebde8d6ce6a7733e956c0b77d2f914f06e32cbe8c53b6fd5'],
  ['pdf-xchange-editor','88ef07756ffad03d5ec62a5bebf827727e0ae15a7f7a8fd46ff8dbc4fa3abeb0']
 ]){
  assert.ok(logos[id]);assert.equal(createHash('sha256').update(fs.readFileSync(new URL('../../site/public/product-logos/'+id+'.webp',import.meta.url))).digest('hex'),sha);
 }
 assert.ok(!logos['updf'] && !logos['apple-preview']);
});
