import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {build} from 'esbuild';
const read=p=>JSON.parse(fs.readFileSync(new URL('../../'+p,import.meta.url),'utf8'));
const c=read('categories/distributed-tracing.json'),en=read('site/src/i18n/distributed-tracing-en.json');
const [j,t,z,o,s,v]=c.products;
test('trace category distinguishes trace backends and telemetry collection',()=>{
 assert.deepEqual(c.products.map(p=>p.id),['jaeger','grafana-tempo','zipkin','opentelemetry-collector','signoz','openobserve']);
 for(const p of c.products){assert.deepEqual(Object.keys(p.features),c.features.map(f=>f.key));assert(p.sources.length>=5);}
 assert.match(j.free_tier_limits,/内存一体版只适合测试/);assert.equal(t.license,'AGPL-3.0');
 assert.equal(t.features.access_control.value,'partial');assert.match(t.free_tier_limits,/不内置用户认证/);
 assert.equal(z.features.otlp.value,'partial');assert.match(z.free_tier_limits,/zipkin-otel/);
 for(const key of ['trace_storage','trace_search','retention'])assert.equal(o.features[key].value,'no');
 assert.equal(o.features.tail_sampling.value,'yes');assert.match(o.free_tier_limits,/contrib 或 K8s/);
 const log=read('categories/log-management.json');
 for(const p of [s,v]){const q=log.products.find(x=>x.id===p.id);for(const k of ['name','github_url','license','open_source','price_summary','free_tier_limits','prices'])assert.deepEqual(p[k],q[k]);}
});
test('trace category public bilingual notes and price rows',async()=>{
 const result=await build({entryPoints:[new URL('../src/lib/display.ts',import.meta.url).pathname],bundle:true,platform:'node',format:'esm',write:false});
 const {cleanPublicText,formatPriceDisplay}=await import('data:text/javascript;base64,'+Buffer.from(result.outputFiles[0].text).toString('base64'));
 assert.equal(cleanPublicText(c.notes),c.notes);assert(en[c.notes]);
 for(const p of c.products){for(const txt of [p.summary,p.price_summary,p.free_tier_limits,...p.prices.map(x=>x.note),...Object.values(p.features).map(x=>x.note)]){assert.equal(cleanPublicText(txt),txt);assert(en[txt],txt);assert.doesNotMatch(en[txt],/[\u4e00-\u9fff]/);}const d=formatPriceDisplay(p,'en');assert.equal(d.summary,en[p.price_summary]);for(const r of d.rows)assert.doesNotMatch(r.plan+r.note,/[\u4e00-\u9fff]/);}
});
test('tracing category search and navigation',async()=>{
 const {prepareSearchIndex,searchCatalog}=await import('../src/lib/search.mjs');
 const idx=prepareSearchIndex(c.products.map(p=>({...p,category_name:c.category_name_zh,category_name_en:'Distributed tracing & APM',summary_en:en[p.summary]})));
 for(const p of c.products)assert.equal(searchCatalog(idx,p.name)[0].id,p.id);
 assert.match(fs.readFileSync(new URL('../src/config.ts',import.meta.url),'utf8'),/"infrastructure-metrics-monitoring", "distributed-tracing", "error-tracking"/);
 const page=fs.readFileSync(new URL('../src/pages/c/[slug].astro',import.meta.url),'utf8');
 assert.match(page,/data-distributed-tracing-notes/);for(const path of ['log-management','infrastructure-metrics-monitoring','ai-agent-observability'])assert(page.includes('/c/'+path+'/'));
});
