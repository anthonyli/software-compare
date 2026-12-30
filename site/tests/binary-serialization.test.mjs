import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {build} from 'esbuild';
const read=p=>JSON.parse(fs.readFileSync(new URL('../../'+p,import.meta.url),'utf8'));
const c=read('categories/binary-serialization.json'),en=read('site/src/i18n/binary-serialization-en.json');
const [p,f,k,a,m,t]=c.products;
test('serialization protocol comparison separates schemas, in-place access and RPC',()=>{
 assert.deepEqual(c.products.map(p=>p.id),['protobuf','flatbuffers','capn-proto','apache-avro','msgpack-c','apache-thrift']);
 for(const p of c.products){assert.equal(p.open_source,true);assert.deepEqual(Object.keys(p.features),c.features.map(f=>f.key));assert(p.sources.length>=5);}
 assert.match(p.free_tier_limits,/C\+\+\/Rust 要求精确匹配/);assert.equal(p.features.rpc.value,'partial');
 assert.equal(f.features.schema_optional.value,'partial');assert.match(f.free_tier_limits,/FlexBuffers 是独立无模式格式/);
 assert.equal(k.latest_release_date,null);assert.match(k.free_tier_limits,/未核实发行包精确发布时间/);assert.match(k.free_tier_limits,/packed 数据通常需要解包/);
 assert.equal(a.features.container.value,'yes');assert.equal(a.features.codegen.value,'partial');
 assert.equal(m.license,'BSL-1.0');assert.equal(m.features.schema_optional.value,'yes');assert.match(m.free_tier_limits,/不代表规范仓库/);
 assert.equal(t.features.rpc.value,'yes');
});
test('serialization public bilingual notes and price rows',async()=>{
 const result=await build({entryPoints:[new URL('../src/lib/display.ts',import.meta.url).pathname],bundle:true,platform:'node',format:'esm',write:false});
 const {cleanPublicText,formatPriceDisplay}=await import('data:text/javascript;base64,'+Buffer.from(result.outputFiles[0].text).toString('base64'));
 assert.equal(cleanPublicText(c.notes),c.notes);assert(en[c.notes]);
 for(const p of c.products){for(const s of [p.summary,p.price_summary,p.free_tier_limits,...p.prices.map(x=>x.note),...Object.values(p.features).map(x=>x.note)]){assert.equal(cleanPublicText(s),s);assert(en[s],s);assert.doesNotMatch(en[s],/[\u4e00-\u9fff]/);}const d=formatPriceDisplay(p,'en');assert.equal(d.summary,en[p.price_summary]);for(const r of d.rows)assert.doesNotMatch(r.plan+r.note,/[\u4e00-\u9fff]/);}
});
test('binary serialization search and related categories',async()=>{
 const {prepareSearchIndex,searchCatalog}=await import('../src/lib/search.mjs');
 const idx=prepareSearchIndex(c.products.map(p=>({...p,category_name:c.category_name_zh,category_name_en:'Binary serialization & protocol tools',summary_en:en[p.summary]})));
 for(const p of c.products)assert.equal(searchCatalog(idx,p.name)[0].id,p.id);
 const page=fs.readFileSync(new URL('../src/pages/c/[slug].astro',import.meta.url),'utf8');
 assert.match(page,/data-binary-serialization-notes/);for(const path of ['api-sdk-generators','message-brokers','service-discovery-config'])assert(page.includes('/c/'+path+'/'));
 assert.match(fs.readFileSync(new URL('../src/config.ts',import.meta.url),'utf8'),/"mobile-app-demo-recording", "binary-serialization"/);
});
