import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {build} from 'esbuild';
const read=p=>JSON.parse(fs.readFileSync(new URL('../../'+p,import.meta.url),'utf8'));
const c=read('categories/compiler-cache-tools.json'),en=read('site/src/i18n/compiler-cache-tools-en.json');
const [s,b,d,k]=c.products;
test('compiler cache comparison distinguishes execution, storage, Rust and source metadata',()=>{
 assert.deepEqual(c.products.map(p=>p.id),['sccache','ccache','buildcache','kache']);
 for(const p of c.products){assert.deepEqual(Object.keys(p.features),c.features.map(f=>f.key));assert(p.sources.length>=4);assert.equal(p.pricing_model,'完全免费');}
 assert.equal(s.license,'Apache-2.0');assert.match(s.free_tier_limits,/增量单元默认不缓存/);assert.match(s.free_tier_limits,/SCCACHE_ALLOW_INCREMENTAL=1 允许编译但不缓存/);assert.match(s.free_tier_limits,/=cache 可缓存符合条件的输出/);assert.match(s.free_tier_limits,/不会恢复或更新本地增量工作目录/);assert.match(s.free_tier_limits,/不分发给远端执行/);assert.equal(s.features.distributed.value,'yes');assert.equal(s.latest_release,'v0.23.0');
 assert.equal(b.license,'GPL-3.0-or-later');assert.equal(b.features.rust.value,'no');assert.equal(b.features.distributed.value,'partial');
 assert.equal(d.github_url,null);assert.equal(d.github_stars,null);assert.equal(d.latest_release_date,null);assert.equal(d.license,'Zlib');assert.match(d.free_tier_limits,/5 GiB/);assert.match(d.free_tier_limits,/TI C6x/);assert.equal(d.features.cuda.value,'unknown');
 assert.match(k.free_tier_limits,/Windows 可执行文件默认关闭/);assert.match(k.free_tier_limits,/1.98/);assert.equal(k.features.distributed.value,'unknown');assert.equal(k.latest_release,'v2.6.1');
});
test('compiler cache public bilingual notes and pricing',async()=>{
 const result=await build({entryPoints:[new URL('../src/lib/display.ts',import.meta.url).pathname],bundle:true,platform:'node',format:'esm',write:false});
 const {cleanPublicText,formatPriceDisplay}=await import('data:text/javascript;base64,'+Buffer.from(result.outputFiles[0].text).toString('base64'));
 assert.equal(cleanPublicText(c.notes),c.notes);assert(en[c.notes]);
 for(const p of c.products){for(const s of [p.summary,p.price_summary,p.free_tier_limits,...p.prices.flatMap(x=>[x.plan,x.note]),...Object.values(p.features).map(x=>x.note)]){assert.equal(cleanPublicText(s),s);assert(en[s],s);assert.doesNotMatch(en[s],/[\u4e00-\u9fff]/);}const d=formatPriceDisplay(p,'en');assert.equal(d.summary,en[p.price_summary]);}
});
test('compiler cache search and category placement',async()=>{
 const {prepareSearchIndex,searchCatalog}=await import('../src/lib/search.mjs');
 const idx=prepareSearchIndex(c.products.map(p=>({...p,category_name:c.category_name_zh,category_name_en:'Compiler caching & build acceleration',summary_en:en[p.summary]})));
 for(const p of c.products)assert.equal(searchCatalog(idx,p.name)[0].id,p.id);
 const page=fs.readFileSync(new URL('../src/pages/c/[slug].astro',import.meta.url),'utf8');
 assert.match(page,/data-compiler-cache-tools-notes/);assert(page.includes('/c/native-build-tools/'));
 assert.match(fs.readFileSync(new URL('../src/config.ts',import.meta.url),'utf8'),/"rpc-frameworks", "compiler-cache-tools"/);
});
