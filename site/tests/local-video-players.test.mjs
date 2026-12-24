import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {build} from 'esbuild';
const read=p=>JSON.parse(fs.readFileSync(new URL('../../'+p,import.meta.url),'utf8'));
const c=read('categories/local-video-players.json'),en=read('site/src/i18n/local-video-players-en.json');
const [v,m,i,b,h,f]=c.products;
test('local video player records distinguish formats, licensing, platform and price scope',()=>{
 assert.deepEqual(c.products.map(p=>p.id),['vlc','mpv','iina','mpc-be','mpc-hc','infuse']);
 for(const p of c.products){assert.deepEqual(Object.keys(p.features),c.features.map(x=>x.key));assert(p.sources.length>=3);}
 const original=read('categories/converters.json').products.find(p=>p.id==='vlc');assert.equal(v.github_url,original.github_url);assert.equal(v.license,original.license);assert.equal(v.source_host_note,original.source_host_note);
 assert.match(v.free_tier_limits,/非 GitHub Release 发布日期/);assert.match(m.free_tier_limits,/非默认硬解/);assert.match(m.free_tier_limits,/macOS 15\+/);
 assert.deepEqual(i.platforms,['macOS']);assert.match(i.free_tier_limits,/Intel 与 Apple Silicon/);
 assert.match(b.free_tier_limits,/不是所有杜比视界格式均支持/);
 assert.equal(h.github_url,'https://github.com/clsid2/mpc-hc');assert.match(h.free_tier_limits,/不是无人维护的原版/);
 assert.equal(f.open_source,false);assert.deepEqual(f.prices.slice(1).map(x=>[x.currency,x.price]),[['USD','1.99'],['USD','16.99'],['USD','99.99'],['CNY','13'],['CNY','88'],['CNY','698'],['JPY','300'],['JPY','2000'],['JPY','15000']]);assert.match(f.free_tier_limits,/不能把官网全部格式都归入免费/);assert.match(f.free_tier_limits,/不表示支持完整 TrueHD Atmos 或 DTS:X 直通/);
});
test('public local video player details and prices remain bilingual',async()=>{
 const result=await build({entryPoints:[new URL('../src/lib/display.ts',import.meta.url).pathname],bundle:true,platform:'node',format:'esm',write:false});
 const {cleanPublicText,formatPriceDisplay}=await import('data:text/javascript;base64,'+Buffer.from(result.outputFiles[0].text).toString('base64'));
 assert.equal(cleanPublicText(c.notes),c.notes);assert(en[c.notes]);
 for(const p of c.products){for(const x of [p.summary,p.price_summary,p.free_tier_limits,...p.prices.map(x=>x.note),...Object.values(p.features).map(x=>x.note)]){assert.equal(cleanPublicText(x),x);assert(en[x],x);assert.doesNotMatch(en[x],/[\u4e00-\u9fff]/);}if(p.latest_release_date_note)assert(en[p.latest_release_date_note]);const display=formatPriceDisplay(p,'en');assert.equal(display.summary,en[p.price_summary]);for(const row of display.rows)assert.doesNotMatch(row.plan+row.note,/[\u4e00-\u9fff]/);}
});
test('VLC retains one identity across its two categories and new products search by name',async()=>{
 const {prepareSearchIndex,searchCatalog}=await import('../src/lib/search.mjs');
 const old=read('categories/converters.json').products.find(p=>p.id==='vlc');
 const idx=prepareSearchIndex([...c.products.map(p=>({...p,category_name:c.category_name_zh,category_name_en:'Local video players and media libraries',summary_en:en[p.summary]})),{...old,category_name:'格式转换',category_name_en:'Format converters'}]);
 for(const p of c.products)assert(searchCatalog(idx,p.name).some(x=>x.id===p.id));
 assert.equal(new Set([old.id,v.id]).size,1);
});
