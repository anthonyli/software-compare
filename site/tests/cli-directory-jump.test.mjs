import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {build} from 'esbuild';
const read=p=>JSON.parse(fs.readFileSync(new URL('../../'+p,import.meta.url),'utf8'));
const c=read('categories/cli-directory-jump.json'),en=read('site/src/i18n/cli-directory-jump-en.json');
const [z,l,s,a]=c.products;
test('Directory navigation distinguishes migration, shell scope and selection behavior',()=>{
 assert.deepEqual(c.products.map(p=>p.id),['zoxide','z-lua','zsh-z','autojump']);
 for(const p of c.products){assert.equal(p.open_source,true);assert.deepEqual(Object.keys(p.features),c.features.map(f=>f.key));assert(p.sources.length>=4);assert.equal(p.pricing_model,'完全免费');assert.equal(p.features.sync.value,'no')}
 assert.equal(z.license,'MIT');assert.match(z.free_tier_limits,/自动迁移 db.zo 到明文 db.txt 并移除旧数据库/);assert.match(z.free_tier_limits,/并非基础跳转的必需组件/);assert.match(z.free_tier_limits,/替换默认 HOME 规则/);assert.equal(z.features.migration.value,'yes');
 assert.match(l.free_tier_limits,/WSL1 另需 Lua filesystem/);assert.match(l.free_tier_limits,/-i 数字列表、-I 可选 fzf/);assert.equal(l.features.parent.value,'yes');
 assert.match(s.free_tier_limits,/仅 Zsh/);assert.match(s.free_tier_limits,/默认文件权限 600/);assert.match(s.free_tier_limits,/超时自动记录可能被丢弃/);assert.equal(s.features.shells.value,'no');
 assert.equal(a.license,'GPL-3.0-or-later');assert.equal(a.latest_release,'22.5.3');assert.equal(a.latest_release_date,null);assert.match(a.latest_release_date_note,/未核实上游 GitHub Release 精确时刻/);assert.match(a.free_tier_limits,/jc 优先子目录而非严格限定范围/);assert.equal(a.features.child.value,'partial');assert.equal(a.features.exclude.value,'unknown');
});
test('Directory jump data stays bilingual in descriptions and price rows',async()=>{
 const result=await build({entryPoints:[new URL('../src/lib/display.ts',import.meta.url).pathname],bundle:true,platform:'node',format:'esm',write:false});
 const {cleanPublicText,formatPriceDisplay}=await import('data:text/javascript;base64,'+Buffer.from(result.outputFiles[0].text).toString('base64'));
 assert.equal(cleanPublicText(c.notes),c.notes);assert(en[c.notes]);
 for(const p of c.products){for(const x of [p.summary,p.price_summary,p.free_tier_limits,...p.prices.map(x=>x.note),...Object.values(p.features).map(x=>x.note)]){assert.equal(cleanPublicText(x),x);assert(en[x],x);assert.doesNotMatch(en[x],/[\u4e00-\u9fff]/);}assert(en[p.latest_release_date_note]);const display=formatPriceDisplay(p,'en');assert.equal(display.summary,en[p.price_summary]);for(const row of display.rows)assert.doesNotMatch(row.plan+row.note+row.price,/[\u4e00-\u9fff]/);}
});
test('Directory navigation names remain independently searchable',async()=>{
 const {prepareSearchIndex,searchCatalog}=await import('../src/lib/search.mjs');
 const idx=prepareSearchIndex(c.products.map(p=>({...p,category_name:c.category_name_zh,category_name_en:'CLI directory navigation',summary_en:en[p.summary]})));
 for(const p of c.products)assert.equal(searchCatalog(idx,p.name)[0]?.id,p.id);
});
