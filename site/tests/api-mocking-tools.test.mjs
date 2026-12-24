import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {build} from 'esbuild';
const read=p=>JSON.parse(fs.readFileSync(new URL('../../'+p,import.meta.url),'utf8'));
const c=read('categories/api-mocking-tools.json'),[mockoon,wire,prism,msw]=c.products;
const en=read('site/src/i18n/api-mocking-tools-en.json');
test('API mock tools separate standalone servers, in-process interception and commercial plans',()=>{
 assert.deepEqual(c.products.map(p=>p.id),['mockoon','wiremock','stoplight-prism','msw']);
 assert.match(c.notes,/使用合成数据/);
 for(const p of c.products){
  assert.equal(p.verified_at,'2026-12-24');assert.deepEqual(Object.keys(p.features),c.features.map(x=>x.key));assert(p.sources.length>=7);assert(p.open_source);assert.equal(p.prices[0].price,'免费');
 }
 assert.equal(mockoon.license,'MIT');assert.match(mockoon.price_summary,/€600\/年未税/);
 assert.deepEqual([mockoon.prices[1].currency,mockoon.prices[1].price,mockoon.prices[1].period],['EUR','120','year']);
 assert.match(mockoon.free_tier_limits,/不绑卡、不自动续费/);assert.match(mockoon.free_tier_limits,/一个并发运行的 Mock 实例/);
 assert.equal(wire.latest_release,'3.13.3');assert.match(wire.free_tier_limits,/4.0.0-beta.47 为预发布/);
 assert.match(wire.free_tier_limits,/1,000 请求\/月及 10 请求\/秒/);assert.equal(wire.features.record_playback.value,'yes');
 assert.equal(prism.latest_release,'v5.16.0');assert.match(prism.free_tier_limits,/Node.js ≥24.18.0/);
 assert.match(prism.free_tier_limits,/Scarf 安装统计依赖/);assert.equal(prism.features.contract_validation.value,'yes');assert.equal(prism.features.record_playback.value,'no');
 assert.equal(msw.features.mock_http.value,'partial');assert.equal(msw.features.client_intercept.value,'yes');assert.match(msw.free_tier_limits,/不建立独立 HTTP 监听服务/);assert.match(msw.free_tier_limits,/@msw\/serve/);assert.match(msw.free_tier_limits,/最低 Node.js 22、TypeScript 5.9/);
});
test('mock catalog and pricing render in both languages',async()=>{
 const result=await build({entryPoints:[new URL('../src/lib/display.ts',import.meta.url).pathname],bundle:true,platform:'node',format:'esm',write:false});
 const {cleanPublicText,formatPriceDisplay}=await import('data:text/javascript;base64,'+Buffer.from(result.outputFiles[0].text).toString('base64'));
 assert.equal(cleanPublicText(c.notes),c.notes);assert(en[c.notes]);
 for(const p of c.products){
  for(const s of [p.summary,p.price_summary,p.free_tier_limits,...p.prices.map(x=>x.note),...Object.values(p.features).map(x=>x.note)]){
   assert.equal(cleanPublicText(s),s);assert(en[s],s);assert.doesNotMatch(en[s],/[\u4e00-\u9fff]/);
  }
  assert(en[p.latest_release_date_note]);assert.doesNotMatch(en[p.latest_release_date_note],/[\u4e00-\u9fff]/);
  const d=formatPriceDisplay(p,'en');assert.equal(d.summary,en[p.price_summary]);for(const r of d.rows)assert.doesNotMatch(r.plan+r.note,/[\u4e00-\u9fff]/);
 }
});
test('mock tool search exact names',async()=>{
 const {prepareSearchIndex,searchCatalog}=await import('../src/lib/search.mjs');
 const idx=prepareSearchIndex(c.products.map(p=>({...p,category_name:c.category_name_zh,category_name_en:'API mocking and service simulation',summary_en:en[p.summary]})));
 for(const [q,id] of [['Mockoon','mockoon'],['WireMock','wiremock'],['Stoplight Prism','stoplight-prism'],['MSW','msw']])assert.equal(searchCatalog(idx,q)[0].id,id);
});
