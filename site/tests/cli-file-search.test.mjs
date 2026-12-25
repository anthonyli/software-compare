import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {build} from 'esbuild';
const read=p=>JSON.parse(fs.readFileSync(new URL('../../'+p,import.meta.url),'utf8'));
const c=read('categories/cli-file-search.json'),en=read('site/src/i18n/cli-file-search-en.json');
const [r,f,u,a,g]=c.products;
test('CLI search tools distinguish filename, text, AST and actual writes',()=>{
 assert.deepEqual(c.products.map(p=>p.id),['ripgrep','fd','ugrep','the-silver-searcher','ast-grep']);
 for(const p of c.products){assert.equal(p.open_source,true);assert.deepEqual(Object.keys(p.features),c.features.map(f=>f.key));assert(p.sources.length>=4);assert.equal(p.pricing_model,'完全免费')}
 assert.equal(r.license,'Unlicense OR MIT');assert.match(r.free_tier_limits,/--replace 只修改输出，不改写源文件/);assert.equal(r.features.rewrite.value,'no');
 assert.equal(f.license,'MIT OR Apache-2.0');assert.match(f.free_tier_limits,/没有内置文件内容检索/);assert.equal(f.features.text.value,'no');
 assert.match(u.free_tier_limits,/ugrep 本身不使用默认配置/);assert.match(u.free_tier_limits,/不等同于 ripgrep 默认/);assert.equal(u.features.interactive.value,'yes');
 assert.equal(a.latest_release,'2.2.0');assert.match(a.latest_release_date_note,/确切发布时刻未核实/);assert.equal(a.maintenance_status,'低频维护');
 assert.equal(g.features.syntax.value,'yes');assert.equal(g.features.rewrite.value,'yes');assert.match(g.free_tier_limits,/不是一般内容 grep、完整语义\/类型分析/);assert.match(g.free_tier_limits,/显式 update-all 会直接接受修改/);
});
test('search data stays bilingual in descriptions and price rows',async()=>{
 const result=await build({entryPoints:[new URL('../src/lib/display.ts',import.meta.url).pathname],bundle:true,platform:'node',format:'esm',write:false});
 const {cleanPublicText,formatPriceDisplay}=await import('data:text/javascript;base64,'+Buffer.from(result.outputFiles[0].text).toString('base64'));
 assert.equal(cleanPublicText(c.notes),c.notes);assert(en[c.notes]);
 for(const p of c.products){for(const x of [p.summary,p.price_summary,p.free_tier_limits,...p.prices.map(x=>x.note),...Object.values(p.features).map(x=>x.note)]){assert.equal(cleanPublicText(x),x);assert(en[x],x);assert.doesNotMatch(en[x],/[\u4e00-\u9fff]/);}assert(en[p.latest_release_date_note]);const display=formatPriceDisplay(p,'en');assert.equal(display.summary,en[p.price_summary]);for(const row of display.rows)assert.doesNotMatch(row.plan+row.note+row.price,/[\u4e00-\u9fff]/);}
});
test('search product names remain independently searchable',async()=>{
 const {prepareSearchIndex,searchCatalog}=await import('../src/lib/search.mjs');
 const idx=prepareSearchIndex(c.products.map(p=>({...p,category_name:c.category_name_zh,category_name_en:'CLI file and text search',summary_en:en[p.summary]})));
 for(const p of c.products)assert.equal(searchCatalog(idx,p.name)[0]?.id,p.id);
});
