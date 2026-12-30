import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {build} from 'esbuild';
const read=p=>JSON.parse(fs.readFileSync(new URL('../../'+p,import.meta.url),'utf8'));
const c=read('categories/batch-file-renamers.json'),en=read('site/src/i18n/batch-file-renamers-en.json');
const [a,b,t,f,n,ant,k]=c.products;
test('rename catalog distinguishes trial, free personal and actual file undo from rule undo',()=>{
 assert.deepEqual(c.products.map(p=>p.id),['advanced-renamer','bulk-rename-utility','transnomino','a-better-finder-rename','name-mangler','ant-renamer','krename']);
 for(const p of c.products){assert.deepEqual(Object.keys(p.features),c.features.map(f=>f.key));assert(p.sources.length>=4);}
 assert.match(a.free_tier_limits,/10,000/);assert.match(a.free_tier_limits,/Linux 为 Beta/);assert.match(a.free_tier_limits,/GPS 坐标会发送给厂商服务/);assert(a.sources.includes('https://www.advancedrenamer.com/privacy'));assert.match(a.free_tier_limits,/5 种方法/);assert.equal(a.features.commercial.value,'no');assert.equal(a.prices[1].price,'未知');
 assert.deepEqual(b.prices.slice(1).map(x=>[x.price,x.period]),[['24.95','once'],['92.95','once']]);assert.equal(b.features.commercial.value,'no');
 assert.equal(t.features.undo.value,'unknown');assert.equal(t.latest_release_date,'2026-04-04');assert.match(t.free_tier_limits,/GPS 地址查询/);assert.equal(t.features.commercial.value,'unknown');assert.equal(t.open_source,false);assert.equal(t.features.automation.value,'partial');assert.match(t.features.automation.note,/9.0 移除了原生 AppleScript 接口/);assert.match(t.features.automation.note,/无人值守改名未核实/);assert.match(t.free_tier_limits,/命令行可打开目录并加载配方/);assert.doesNotMatch(t.free_tier_limits,/强制执行/);assert.match(en[t.features.automation.note],/removed in 9.0/);assert.match(en[t.free_tier_limits],/unattended renaming are unverified/);
 assert.equal(f.features.undo.value,'no');assert.match(f.free_tier_limits,/前 10 个文件/);assert.match(f.free_tier_limits,/App Store/);
 assert.equal(n.features.metadata.value,'partial');assert.match(n.features.undo.note,/最近一次/);assert.equal(n.prices[1].price,'19');
 assert.equal(ant.license,'GPL-2.0-or-later');assert.match(ant.features.undo.note,/单级/);assert.equal(ant.features.commercial.value,'yes');
 assert.match(k.free_tier_limits,/GPL_V3/);assert.match(k.free_tier_limits,/GPL-2.0/);assert.equal(k.features.undo.value,'partial');assert.match(k.features.undo.note,/undo 文件/);
});
test('rename comparison bilingual notes and pricing display',async()=>{
 const result=await build({entryPoints:[new URL('../src/lib/display.ts',import.meta.url).pathname],bundle:true,platform:'node',format:'esm',write:false});
 const {cleanPublicText,formatPriceDisplay}=await import('data:text/javascript;base64,'+Buffer.from(result.outputFiles[0].text).toString('base64'));
 assert.equal(cleanPublicText(c.notes),c.notes);assert(en[c.notes]);
 for(const p of c.products){for(const s of [p.summary,p.price_summary,p.free_tier_limits,...p.prices.flatMap(x=>[x.plan,x.note]),...Object.values(p.features).map(x=>x.note)]){assert.equal(cleanPublicText(s),s);assert(en[s],s);assert.doesNotMatch(en[s],/[\u4e00-\u9fff]/);}const d=formatPriceDisplay(p,'en');assert.equal(d.summary,en[p.price_summary]);for(const r of d.rows)assert.doesNotMatch(r.plan+r.note,/[\u4e00-\u9fff]/);}
});
test('rename search and related categories',async()=>{
 const {prepareSearchIndex,searchCatalog}=await import('../src/lib/search.mjs');
 const idx=prepareSearchIndex(c.products.map(p=>({...p,category_name:c.category_name_zh,category_name_en:'Batch file renamers',summary_en:en[p.summary]})));
 for(const p of c.products)assert.equal(searchCatalog(idx,p.name)[0].id,p.id);
 const page=fs.readFileSync(new URL('../src/pages/c/[slug].astro',import.meta.url),'utf8');
 assert.match(page,/data-batch-file-renamers-notes/);for(const path of ['duplicate-file-finders','terminal-file-managers','photo-management'])assert(page.includes('/c/'+path+'/'));
 assert.match(fs.readFileSync(new URL('../src/config.ts',import.meta.url),'utf8'),/"desktop-input-automation", "batch-file-renamers"/);
});
