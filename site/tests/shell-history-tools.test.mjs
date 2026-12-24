import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {build} from 'esbuild';
const read=p=>JSON.parse(fs.readFileSync(new URL('../../'+p,import.meta.url),'utf8'));
const c=read('categories/shell-history-tools.json'),en=read('site/src/i18n/shell-history-tools-en.json');
const [a,m,h,f]=c.products;
test('history tools distinguish command databases, sync and shell integration',()=>{
 assert.deepEqual(c.products.map(p=>p.id),['atuin','mcfly','hstr','fzf']);
 for(const p of c.products){assert.equal(p.open_source,true);assert.deepEqual(Object.keys(p.features),c.features.map(f=>f.key));assert(p.sources.length>=4);assert.equal(p.pricing_model,'完全免费')}
 assert.match(a.free_tier_limits,/输出捕获默认关闭/);assert.match(a.free_tier_limits,/捕获的输出不随历史同步/);assert.equal(a.features.sync.value,'yes');assert.equal(a.features.self_host.value,'yes');
 assert.match(m.free_tier_limits,/保留普通 Shell 历史/);assert.match(m.free_tier_limits,/模糊模式需启用/);assert.equal(m.features.sync.value,'no');
 assert.match(h.free_tier_limits,/Windows 通过 WSL 而非原生程序/);assert.match(h.free_tier_limits,/不等于阻止秘密写入 Shell 历史/);assert.equal(h.features.storage.value,'no');
 assert.match(f.free_tier_limits,/Windows 原生二进制不等于官方内置 PowerShell 历史绑定/);assert.match(f.free_tier_limits,/并非命令历史数据库/);assert.equal(f.features.general.value,'yes');assert.equal(f.features.storage.value,'no');
});
test('history data stays bilingual in descriptions and price rows',async()=>{
 const result=await build({entryPoints:[new URL('../src/lib/display.ts',import.meta.url).pathname],bundle:true,platform:'node',format:'esm',write:false});
 const {cleanPublicText,formatPriceDisplay}=await import('data:text/javascript;base64,'+Buffer.from(result.outputFiles[0].text).toString('base64'));
 assert.equal(cleanPublicText(c.notes),c.notes);assert(en[c.notes]);
 for(const p of c.products){for(const x of [p.summary,p.price_summary,p.free_tier_limits,...p.prices.map(x=>x.note),...Object.values(p.features).map(x=>x.note)]){assert.equal(cleanPublicText(x),x);assert(en[x],x);assert.doesNotMatch(en[x],/[\u4e00-\u9fff]/);}assert(en[p.latest_release_date_note]);const display=formatPriceDisplay(p,'en');assert.equal(display.summary,en[p.price_summary]);for(const row of display.rows)assert.doesNotMatch(row.plan+row.note+row.price,/[\u4e00-\u9fff]/);}
});
test('history names remain independently searchable',async()=>{
 const {prepareSearchIndex,searchCatalog}=await import('../src/lib/search.mjs');
 const idx=prepareSearchIndex(c.products.map(p=>({...p,category_name:c.category_name_zh,category_name_en:'Shell history and fuzzy search',summary_en:en[p.summary]})));
 for(const p of c.products)assert.equal(searchCatalog(idx,p.name)[0]?.id,p.id);
});
