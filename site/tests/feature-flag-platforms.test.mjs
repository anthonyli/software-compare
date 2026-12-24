import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {build} from 'esbuild';
const read=p=>JSON.parse(fs.readFileSync(new URL('../../'+p,import.meta.url),'utf8'));
const c=read('categories/feature-flag-platforms.json'),[l,u,f,g,p,k]=c.products;
const en=read('site/src/i18n/feature-flag-platforms-en.json');
test('feature flag platforms preserve metering, license scope and experiment distinction',()=>{
 assert.deepEqual(c.products.map(p=>p.id),['launchdarkly','unleash','flagsmith','growthbook','flipt','configcat']);
 for(const p of c.products){assert.deepEqual(Object.keys(p.features),c.features.map(f=>f.key));assert(p.sources.length>=6);}
 assert.match(l.free_tier_limits,/5 服务连接、1,000 客户端 MAU/);assert.equal(l.features.self_host.value,'no');
 assert.match(u.license,/AGPL-3.0/);assert.match(u.license,/Docker Apache-2.0/);assert.match(u.free_tier_limits,/1 项目 2 环境不可自调/);
 assert.equal(f.source_availability,'partial');assert.match(f.free_tier_limits,/不把额度视为完整免费实验权限/);
 assert.match(g.license,/MIT 核心/);assert.match(g.free_tier_limits,/不限.*用户|无限用户/);assert.match(g.free_tier_limits,/仓库 1M events/);
 assert.equal(p.open_source,false);assert.match(p.license,/FCL-1.0-MIT/);assert.match(p.free_tier_limits,/每个版本公开两周年/);
 assert.match(k.free_tier_limits,/5M config JSON downloads/);assert.equal(k.features.experiment_analysis.value,'partial');
});
test('feature flag platforms bilingual notes and prices stay public',async()=>{
 const result=await build({entryPoints:[new URL('../src/lib/display.ts',import.meta.url).pathname],bundle:true,platform:'node',format:'esm',write:false});
 const {cleanPublicText,formatPriceDisplay}=await import('data:text/javascript;base64,'+Buffer.from(result.outputFiles[0].text).toString('base64'));
 assert.equal(cleanPublicText(c.notes),c.notes);assert(en[c.notes]);
 for(const p of c.products){for(const s of [p.summary,p.price_summary,p.free_tier_limits,...p.prices.map(x=>x.note),...Object.values(p.features).map(x=>x.note)]){assert.equal(cleanPublicText(s),s);assert(en[s]);assert.doesNotMatch(en[s],/[\u4e00-\u9fff]/);}
 if(p.latest_release_date_note)assert(en[p.latest_release_date_note]);const d=formatPriceDisplay(p,'en');assert.equal(d.summary,en[p.price_summary]);for(const row of d.rows)assert.doesNotMatch(row.plan+row.note,/[\u4e00-\u9fff]/);}
});
test('feature flag platform names searchable',async()=>{
 const {prepareSearchIndex,searchCatalog}=await import('../src/lib/search.mjs');
 const idx=prepareSearchIndex(c.products.map(p=>({...p,category_name:c.category_name_zh,category_name_en:'Feature flags and progressive delivery',summary_en:en[p.summary]})));
 for(const p of c.products)assert.equal(searchCatalog(idx,p.name)[0].id,p.id);
});
