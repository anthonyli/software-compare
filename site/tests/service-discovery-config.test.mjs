import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {build} from 'esbuild';
const read=p=>JSON.parse(fs.readFileSync(new URL('../../'+p,import.meta.url),'utf8'));
const c=read('categories/service-discovery-config.json'),en=read('site/src/i18n/service-discovery-config-en.json');
const [n,h,e,z,u,a]=c.products;
test('service registers, dynamic configuration portals and coordination primitives differ',()=>{
 assert.deepEqual(c.products.map(p=>p.id),['nacos','consul','etcd','apache-zookeeper','netflix-eureka','apollo-config']);
 for(const p of c.products){assert.equal(typeof p.open_source,'boolean');assert.deepEqual(Object.keys(p.features),c.features.map(f=>f.key));assert(p.sources.length>=5);}
 assert.equal(h.open_source,false);assert.equal(h.license,'BUSL-1.1');assert.match(h.free_tier_limits,/2025-11-12/);assert.match(n.free_tier_limits,/AgentSpec/);
 for(const p of [e,z]){assert.equal(p.features.registry.value,'partial');assert.equal(p.features.health.value,'partial');assert.equal(p.features.config.value,'partial');}
 assert.equal(z.latest_release,'3.10.0');assert.match(z.free_tier_limits,/stable 3.9.7/);
 assert.equal(u.latest_release,'v2.0.6');assert.match(u.free_tier_limits,/自我保护可能保留已失效实例/);
 assert.equal(a.features.registry.value,'no');assert.equal(a.features.rollback.value,'yes');
});
test('bilingual public text and prices',async()=>{
 const result=await build({entryPoints:[new URL('../src/lib/display.ts',import.meta.url).pathname],bundle:true,platform:'node',format:'esm',write:false});
 const {cleanPublicText,formatPriceDisplay}=await import('data:text/javascript;base64,'+Buffer.from(result.outputFiles[0].text).toString('base64'));
 assert.equal(cleanPublicText(c.notes),c.notes);assert(en[c.notes]);
 for(const p of c.products){for(const s of [p.summary,p.price_summary,p.free_tier_limits,...p.prices.map(x=>x.note),...Object.values(p.features).map(x=>x.note)]){assert.equal(cleanPublicText(s),s);assert(en[s],s);assert.doesNotMatch(en[s],/[\u4e00-\u9fff]/);}const d=formatPriceDisplay(p,'en');assert.equal(d.summary,en[p.price_summary]);for(const r of d.rows)assert.doesNotMatch(r.plan+r.note,/[\u4e00-\u9fff]/);}
});
test('configuration category search and navigation',async()=>{
 const {prepareSearchIndex,searchCatalog}=await import('../src/lib/search.mjs');
 const idx=prepareSearchIndex(c.products.map(p=>({...p,category_name:c.category_name_zh,category_name_en:'Service discovery & configuration',summary_en:en[p.summary]})));
 for(const p of c.products)assert.equal(searchCatalog(idx,p.name)[0].id,p.id);
 assert.match(fs.readFileSync(new URL('../src/config.ts',import.meta.url),'utf8'),/"database-migrations", "service-discovery-config", "public-service-tunnels"/);
 const page=fs.readFileSync(new URL('../src/pages/c/[slug].astro',import.meta.url),'utf8');
 assert.match(page,/data-service-discovery-config-notes/);for(const path of ['api-gateways','feature-flag-platforms','application-secrets-management','distributed-tracing'])assert(page.includes('/c/'+path+'/'));
});
