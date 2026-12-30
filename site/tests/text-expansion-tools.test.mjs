import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {build} from 'esbuild';
const read=p=>JSON.parse(fs.readFileSync(new URL('../../'+p,import.meta.url),'utf8'));
const c=read('categories/text-expansion-tools.json'),en=read('site/src/i18n/text-expansion-tools-en.json');
const [e,t,y,a,b,p]=c.products;
test('text-expansion comparison separates free allowances, operating systems and storage',()=>{
 assert.deepEqual(c.products.map(p=>p.id),['espanso','textexpander','typinator','atext','text-blaze','phraseexpress']);
 for(const p of c.products){assert.deepEqual(Object.keys(p.features),c.features.map(f=>f.key));assert(p.sources.length>=4);}
 assert.equal(e.license,'GPL-3.0-or-later');assert.equal(e.features.app_rules.value,'partial');assert.match(e.free_tier_limits,/Wayland 仍为实验支持/);
 assert.match(t.free_tier_limits,/5 个活跃，每两周可替换 1 个/);assert.deepEqual(t.prices.slice(1).map(x=>x.price),['60','120']);assert.equal(t.features.local_data.value,'no');
 assert.deepEqual(y.prices.map(x=>[x.price,x.period]),[['59.99','once'],['39.99','year'],['79.99','year']]);assert.match(y.free_tier_limits,/工作或公司使用需要 Business/);assert.match(y.free_tier_limits,/Mac 功能受限试用无时间限制/);
 assert.equal(a.prices[1].price,'未知');assert.match(a.free_tier_limits,/到期不自动续扣/);assert.equal(a.latest_release_date,'2024-09-09');
 assert.match(b.free_tier_limits,/20 个活跃短语/);assert.match(b.free_tier_limits,/每天可试用 5 次/);assert.deepEqual(b.prices.slice(1).map(x=>x.price),['35.88','83.88']);assert.equal(b.features.local_data.value,'no');
 assert.match(p.free_tier_limits,/12 个月更新/);assert.match(p.free_tier_limits,/Mac\/Windows 不可同时共用/);assert.equal(p.features.rich_content.value,'partial');
});
test('text expansion public English notes and annual price display',async()=>{
 const result=await build({entryPoints:[new URL('../src/lib/display.ts',import.meta.url).pathname],bundle:true,platform:'node',format:'esm',write:false});
 const {cleanPublicText,formatPriceDisplay}=await import('data:text/javascript;base64,'+Buffer.from(result.outputFiles[0].text).toString('base64'));
 assert.equal(cleanPublicText(c.notes),c.notes);assert(en[c.notes]);
 for(const p of c.products){for(const s of [p.summary,p.price_summary,p.free_tier_limits,...p.prices.flatMap(x=>[x.plan,x.note]),...Object.values(p.features).map(x=>x.note)]){assert.equal(cleanPublicText(s),s);assert(en[s],s);assert.doesNotMatch(en[s],/[\u4e00-\u9fff]/);}const d=formatPriceDisplay(p,'en');assert.equal(d.summary,en[p.price_summary]);for(const r of d.rows)assert.doesNotMatch(r.plan+r.note,/[\u4e00-\u9fff]/);}
});
test('text expansion search and related categories',async()=>{
 const {prepareSearchIndex,searchCatalog}=await import('../src/lib/search.mjs');
 const idx=prepareSearchIndex(c.products.map(p=>({...p,category_name:c.category_name_zh,category_name_en:'Text expansion and reusable snippets',summary_en:en[p.summary]})));
 for(const p of c.products)assert.equal(searchCatalog(idx,p.name)[0].id,p.id);
 const page=fs.readFileSync(new URL('../src/pages/c/[slug].astro',import.meta.url),'utf8');
 assert.match(page,/data-text-expansion-tools-notes/);for(const path of ['clipboard-managers','launchers','input-source-switchers'])assert(page.includes('/c/'+path+'/'));
 assert.match(fs.readFileSync(new URL('../src/config.ts',import.meta.url),'utf8'),/"text-expansion-tools", "launchers", "clipboard-managers"/);
});
