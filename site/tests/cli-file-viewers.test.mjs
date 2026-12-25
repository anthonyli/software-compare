import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {build} from 'esbuild';
const read=p=>JSON.parse(fs.readFileSync(new URL('../../'+p,import.meta.url),'utf8'));
const c=read('categories/cli-file-viewers.json'),en=read('site/src/i18n/cli-file-viewers-en.json');
const [b,e,l,t]=c.products;
test('CLI viewers distinguish content, filename listings, Git and structured output',()=>{
 assert.deepEqual(c.products.map(p=>p.id),['bat','eza','lsd','unix-tree']);
 for(const p of c.products){assert.equal(p.open_source,true);assert.deepEqual(Object.keys(p.features),c.features.map(f=>f.key));assert(p.sources.length>=4);assert.equal(p.pricing_model,'完全免费')}
 assert.equal(b.license,'MIT OR Apache-2.0');assert.equal(b.features.content.value,'yes');assert.equal(b.features.tree.value,'no');assert.match(b.free_tier_limits,/非交互输出默认纯文本/);assert.match(b.free_tier_limits,/不应执行所查看文件所在 Git 仓库配置中的过滤命令/);assert.match(b.free_tier_limits,/--sanitize=always 连管道输出一起清理/);
 assert.equal(e.license,'EUPL-1.2');assert.equal(e.features.content.value,'no');assert.match(e.free_tier_limits,/no_libgit 发行包不具备相同 Git 能力/);assert.match(e.free_tier_limits,/参数与 ls 不完全兼容/);
 assert.equal(l.license,'Apache-2.0');assert.equal(l.features.filter.value,'partial');assert.match(l.free_tier_limits,/--git 仅长列表生效/);assert.match(l.free_tier_limits,/未核实 .gitignore 自动解析/);assert.match(l.free_tier_limits,/2025 年 10 月/);
 assert.equal(t.license,'GPL-2.0-or-later');assert.equal(t.features.export.value,'yes');assert.equal(t.features.git.value,'no');assert.match(t.free_tier_limits,/-R 会在深度边界写入 00Tree.html/);assert.match(t.free_tier_limits,/树根上方 ignore 文件的相对规则仍可能不适用/);assert.match(t.free_tier_limits,/与 Windows 内置 tree.exe 不同/);
});
test('CLI viewer descriptions and price rows are bilingual',async()=>{
 const result=await build({entryPoints:[new URL('../src/lib/display.ts',import.meta.url).pathname],bundle:true,platform:'node',format:'esm',write:false});
 const {cleanPublicText,formatPriceDisplay}=await import('data:text/javascript;base64,'+Buffer.from(result.outputFiles[0].text).toString('base64'));
 assert.equal(cleanPublicText(c.notes),c.notes);assert(en[c.notes]);
 for(const p of c.products){for(const x of [p.summary,p.price_summary,p.free_tier_limits,...p.prices.map(x=>x.note),...Object.values(p.features).map(x=>x.note)]){assert.equal(cleanPublicText(x),x);assert(en[x],x);assert.doesNotMatch(en[x],/[\u4e00-\u9fff]/);}assert(en[p.latest_release_date_note]);const display=formatPriceDisplay(p,'en');assert.equal(display.summary,en[p.price_summary]);for(const row of display.rows)assert.doesNotMatch(row.plan+row.note+row.price,/[\u4e00-\u9fff]/);}
});
test('CLI viewing tools remain independently searchable',async()=>{
 const {prepareSearchIndex,searchCatalog}=await import('../src/lib/search.mjs');
 const idx=prepareSearchIndex(c.products.map(p=>({...p,category_name:c.category_name_zh,category_name_en:'CLI file viewers and listing',summary_en:en[p.summary]})));
 for(const p of c.products)assert.equal(searchCatalog(idx,p.name)[0]?.id,p.id);
});
