import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {build} from 'esbuild';
const read=p=>JSON.parse(fs.readFileSync(new URL('../../'+p,import.meta.url),'utf8'));
const c=read('categories/rpc-frameworks.json'),en=read('site/src/i18n/rpc-frameworks-en.json');
const [g,connect,d,t,k,b]=c.products;
test('RPC comparison separates native streaming, browser transport and TypeScript inference',()=>{
 assert.deepEqual(c.products.map(p=>p.id),['grpc','connect-rpc','apache-dubbo','trpc','kitex','apache-brpc']);
 for(const p of c.products){assert.equal(p.open_source,true);assert.deepEqual(Object.keys(p.features),c.features.map(f=>f.key));assert(p.sources.length>=5);}
 assert.equal(g.features.web_client.value,'partial');assert.match(g.free_tier_limits,/默认不设置 deadline/);
 assert.equal(connect.latest_release,'v2.2.0');assert.match(connect.free_tier_limits,/服务端显式开启并限制 origin\/header/);
 assert.match(d.free_tier_limits,/HTTP\/1 仅 unary/);
 assert.equal(t.features.codegen.value,'no');assert.equal(t.features.bidi_stream.value,'no');assert.match(t.free_tier_limits,/运行时输入验证/);
 assert.match(k.free_tier_limits,/Thrift payload/);
 assert.equal(b.features.bidi_stream.value,'partial');assert(!b.platforms.includes('Windows'));assert.match(b.free_tier_limits,/不能把该能力等同标准 gRPC 双向流/);
});
test('RPC public bilingual notes and free-software pricing',async()=>{
 const result=await build({entryPoints:[new URL('../src/lib/display.ts',import.meta.url).pathname],bundle:true,platform:'node',format:'esm',write:false});
 const {cleanPublicText,formatPriceDisplay}=await import('data:text/javascript;base64,'+Buffer.from(result.outputFiles[0].text).toString('base64'));
 assert.equal(cleanPublicText(c.notes),c.notes);assert(en[c.notes]);
 for(const p of c.products){for(const s of [p.summary,p.price_summary,p.free_tier_limits,...p.prices.map(x=>x.note),...Object.values(p.features).map(x=>x.note)]){assert.equal(cleanPublicText(s),s);assert(en[s],s);assert.doesNotMatch(en[s],/[\u4e00-\u9fff]/);}const d=formatPriceDisplay(p,'en');assert.equal(d.summary,en[p.price_summary]);for(const r of d.rows)assert.doesNotMatch(r.plan+r.note,/[\u4e00-\u9fff]/);}
});
test('RPC search and related categories',async()=>{
 const {prepareSearchIndex,searchCatalog}=await import('../src/lib/search.mjs');
 const idx=prepareSearchIndex(c.products.map(p=>({...p,category_name:c.category_name_zh,category_name_en:'RPC & microservice communication frameworks',summary_en:en[p.summary]})));
 for(const p of c.products)assert.equal(searchCatalog(idx,p.name)[0].id,p.id);
 const page=fs.readFileSync(new URL('../src/pages/c/[slug].astro',import.meta.url),'utf8');
 assert.match(page,/data-rpc-frameworks-notes/);for(const path of ['binary-serialization','api-gateways','service-discovery-config'])assert(page.includes('/c/'+path+'/'));
 assert.match(fs.readFileSync(new URL('../src/config.ts',import.meta.url),'utf8'),/"binary-serialization", "rpc-frameworks"/);
});
