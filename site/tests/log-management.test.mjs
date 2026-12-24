import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {build} from 'esbuild';
const read=p=>JSON.parse(fs.readFileSync(new URL('../../'+p,import.meta.url),'utf8'));
const c=read('categories/log-management.json'),en=read('site/src/i18n/log-management-en.json');
const [l,o,s,g,a]=c.products;
test('log management differentiates licenses and cost meters',()=>{
 assert.deepEqual(c.products.map(p=>p.id),['grafana-loki','openobserve','signoz','graylog','axiom']);
 for(const p of c.products){assert.deepEqual(Object.keys(p.features),c.features.map(f=>f.key));assert(p.sources.length>=5);}
 assert.equal(l.license,'AGPL-3.0');assert.equal(l.features.rbac.value,'partial');assert.match(l.free_tier_limits,/无内置应用层用户鉴权/);assert.match(l.free_tier_limits,/100 倍/);
 assert.match(o.free_tier_limits,/每个 UTC 日未压缩摄入最多 50 GB/);assert.match(o.free_tier_limits,/要求保留遥测/);assert.match(o.free_tier_limits,/US\$0.50\/GB/);
 assert.match(s.license,/MIT/);assert.match(s.free_tier_limits,/不是基础费再加所有摄入/);assert.equal(s.features.audit.value,'paid');
 assert.equal(g.open_source,false);assert.equal(g.license,'SSPL-1.0');assert.equal(g.prices[1].price,'15000');
 assert.match(a.free_tier_limits,/查询计算每月 10 GB-hours/);assert.equal(a.open_source,false);assert.equal(a.features.self_host.value,'no');
});
test('log management notes and price boundaries remain public and bilingual',async()=>{
 const result=await build({entryPoints:[new URL('../src/lib/display.ts',import.meta.url).pathname],bundle:true,platform:'node',format:'esm',write:false});
 const {cleanPublicText,formatPriceDisplay}=await import('data:text/javascript;base64,'+Buffer.from(result.outputFiles[0].text).toString('base64'));
 assert.equal(cleanPublicText(c.notes),c.notes);assert(en[c.notes]);
 for(const p of c.products){for(const s of [p.summary,p.price_summary,p.free_tier_limits,...p.prices.map(x=>x.note),...Object.values(p.features).map(x=>x.note)]){assert.equal(cleanPublicText(s),s);assert(en[s],s);assert.doesNotMatch(en[s],/[\u4e00-\u9fff]/);}if(p.latest_release_date_note)assert(en[p.latest_release_date_note]);const d=formatPriceDisplay(p,'en');assert.equal(d.summary,en[p.price_summary]);for(const row of d.rows)assert.doesNotMatch(row.plan+row.note,/[\u4e00-\u9fff]/);}
});
test('log management exact searches',async()=>{
 const {prepareSearchIndex,searchCatalog}=await import('../src/lib/search.mjs');
 const idx=prepareSearchIndex(c.products.map(p=>({...p,category_name:c.category_name_zh,category_name_en:'Centralized log management and search',summary_en:en[p.summary]})));
 for(const p of c.products)assert.equal(searchCatalog(idx,p.name)[0].id,p.id);
});
