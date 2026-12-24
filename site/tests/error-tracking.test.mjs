import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {build} from 'esbuild';
const read=p=>JSON.parse(fs.readFileSync(new URL('../../'+p,import.meta.url),'utf8'));
const c=read('categories/error-tracking.json'),en=read('site/src/i18n/error-tracking-en.json');
const [s,g,b,r,k]=c.products;
test('error trackers preserve licensing, quotas and crash data boundaries',()=>{
 assert.deepEqual(c.products.map(p=>p.id),['sentry','glitchtip','bugsnag','rollbar','bugsink']);
 for(const p of c.products){assert.deepEqual(Object.keys(p.features),c.features.map(f=>f.key));assert(p.sources.length>=5);}
 assert.equal(s.open_source,false);assert.match(s.license,/FSL/);assert.match(s.free_tier_limits,/不含 Seer 等闭源 AI/);assert.equal(s.prices[2].price,'312');
 assert.equal(g.license,'MIT');assert.equal(g.open_source,true);assert.match(g.free_tier_limits,/两倍上限完全停止/);assert.match(g.free_tier_limits,/没有技术付费墙/);
 assert.match(b.free_tier_limits,/一份计 5 events/);assert.match(b.free_tier_limits,/会自动升到下一方案/);
 assert.match(r.free_tier_limits,/不是归组数/);assert.equal(r.prices[1].price,'90');
 assert.equal(k.open_source,false);assert.match(k.license,/PolyForm Shield/);assert.match(k.free_tier_limits,/数量不是天数/);assert.equal(k.features.session_replay.value,'no');
});
test('error tracking notes and price boundaries remain public and bilingual',async()=>{
 const result=await build({entryPoints:[new URL('../src/lib/display.ts',import.meta.url).pathname],bundle:true,platform:'node',format:'esm',write:false});
 const {cleanPublicText,formatPriceDisplay}=await import('data:text/javascript;base64,'+Buffer.from(result.outputFiles[0].text).toString('base64'));
 assert.equal(cleanPublicText(c.notes),c.notes);assert(en[c.notes]);
 for(const p of c.products){for(const s of [p.summary,p.price_summary,p.free_tier_limits,...p.prices.map(x=>x.note),...Object.values(p.features).map(x=>x.note)]){assert.equal(cleanPublicText(s),s);assert(en[s],s);assert.doesNotMatch(en[s],/[\u4e00-\u9fff]/);}if(p.latest_release_date_note)assert(en[p.latest_release_date_note]);const d=formatPriceDisplay(p,'en');assert.equal(d.summary,en[p.price_summary]);for(const row of d.rows)assert.doesNotMatch(row.plan+row.note,/[\u4e00-\u9fff]/);}
});
test('error tracking exact searches',async()=>{
 const {prepareSearchIndex,searchCatalog}=await import('../src/lib/search.mjs');
 const idx=prepareSearchIndex(c.products.map(p=>({...p,category_name:c.category_name_zh,category_name_en:'Application error tracking and crash monitoring',summary_en:en[p.summary]})));
 for(const p of c.products)assert.equal(searchCatalog(idx,p.name)[0].id,p.id);
});
