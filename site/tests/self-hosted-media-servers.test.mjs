import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {build} from 'esbuild';
const read=p=>JSON.parse(fs.readFileSync(new URL('../../'+p,import.meta.url),'utf8'));
const c=read('categories/self-hosted-media-servers.json'),en=read('site/src/i18n/self-hosted-media-servers-en.json');
const [j,p,e,u]=c.products;
test('media servers preserve license, paid remote access, hardware and release boundaries',()=>{
 assert.deepEqual(c.products.map(x=>x.id),['jellyfin','plex-media-server','emby-server','universal-media-server']);
 for(const x of c.products){assert.deepEqual(Object.keys(x.features),c.features.map(f=>f.key));assert(x.sources.length>=3);}
 assert.match(j.license,/GPL-2.0; binaries GPLv3/);assert.match(j.free_tier_limits,/不能简单写成 GPL-2.0-only/);assert.equal(j.features.dlna.value,'partial');
 assert.deepEqual(p.prices.slice(1).map(x=>x.price),['2.99','29.99','6.99','69.99','249.99','749.99']);assert.match(p.free_tier_limits,/管理员有 Pass 时已授权观众不必另外买远程券/);assert.match(p.free_tier_limits,/远程串流不受此视频订阅要求影响/);
 assert.equal(e.open_source,false);assert.match(e.free_tier_limits,/不是 30 个并发连接/);assert.match(e.free_tier_limits,/NVIDIA Shield 和 WD NAS 例外/);assert.deepEqual(e.prices.slice(1).map(x=>x.price),['4.99','54','119']);
 assert.match(u.free_tier_limits,/不能把所有最新安装包都描述为即时免费/);assert.match(u.free_tier_limits,/硬解默认关闭/);assert.equal(u.latest_release,'15.10.0 (public)');
});
test('public media server details and price notes remain bilingual',async()=>{
 const result=await build({entryPoints:[new URL('../src/lib/display.ts',import.meta.url).pathname],bundle:true,platform:'node',format:'esm',write:false});
 const {cleanPublicText,formatPriceDisplay}=await import('data:text/javascript;base64,'+Buffer.from(result.outputFiles[0].text).toString('base64'));
 assert.equal(cleanPublicText(c.notes),c.notes);assert(en[c.notes]);
 for(const p of c.products){for(const x of [p.summary,p.price_summary,p.free_tier_limits,...p.prices.map(x=>x.note),...Object.values(p.features).map(x=>x.note)]){assert.equal(cleanPublicText(x),x);assert(en[x],x);assert.doesNotMatch(en[x],/[\u4e00-\u9fff]/);}if(p.latest_release_date_note)assert(en[p.latest_release_date_note]);const display=formatPriceDisplay(p,'en');assert.equal(display.summary,en[p.price_summary]);for(const row of display.rows)assert.doesNotMatch(row.plan+row.note+row.price,/[\u4e00-\u9fff]/);}
});
test('server products are searchable by distinct name',async()=>{
 const {prepareSearchIndex,searchCatalog}=await import('../src/lib/search.mjs');
 const idx=prepareSearchIndex(c.products.map(p=>({...p,category_name:c.category_name_zh,category_name_en:'Self-hosted media servers',summary_en:en[p.summary]})));
 for(const p of c.products)assert(searchCatalog(idx,p.name).some(x=>x.id===p.id));
});
