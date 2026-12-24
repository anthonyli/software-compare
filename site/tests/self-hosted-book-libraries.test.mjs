import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {build} from 'esbuild';
const read=p=>JSON.parse(fs.readFileSync(new URL('../../'+p,import.meta.url),'utf8'));
const c=read('categories/self-hosted-book-libraries.json'),en=read('site/src/i18n/self-hosted-book-libraries-en.json');
const [k,m,w,cwa,a,g]=c.products;
test('book servers preserve price, formats, sync and client limitations',()=>{
 assert.deepEqual(c.products.map(p=>p.id),['kavita','komga','calibre-web','calibre-web-automated','audiobookshelf','grimmory']);
 for(const p of c.products){assert.equal(p.open_source,true);assert.deepEqual(Object.keys(p.features),c.features.map(f=>f.key));assert(p.sources.length>=4)}
 assert.equal(k.prices[1].price,'4');assert.equal(k.prices[1].period,'month');assert.match(k.free_tier_limits,/中国用户曾报告 Kavita\+ 连接问题/);assert.match(k.free_tier_limits,/Kobo 原店转发默认开启可关闭/);
 assert.match(m.free_tier_limits,/Kobo Sync 仅传 EPUB/);assert.equal(m.features.device_progress.value,'partial');
 assert.match(w.free_tier_limits,/需要有效 Calibre metadata.db/);assert.equal(w.features.audiobook.value,'unknown');
 assert.equal(cwa.id,'calibre-web-automated');assert.notEqual(cwa.github_url,w.github_url);assert.equal(cwa.pricing_model,'完全免费');assert.equal(cwa.license,'GPL-3.0');
 assert.match(cwa.free_tier_limits,/投递目录会移除已处理文件；切勿把唯一原件目录映射为投递目录/);
 assert.match(cwa.free_tier_limits,/默认处理原件保存在 .*，可关闭，不等于独立全量备份/);
 assert.match(cwa.free_tier_limits,/每实例仅一个库/);assert.match(cwa.free_tier_limits,/不能推断普遍双向进度或跨客户端批注/);
 assert.match(en[cwa.free_tier_limits],/The watched import folder removes processed files; do not map the only copy of your originals as the import folder/);
 assert.match(en[cwa.free_tier_limits],/not an independent full backup/);
 assert.equal(cwa.features.device_progress.value,'partial');assert.equal(cwa.features.audiobook.value,'unknown');assert.match(cwa.free_tier_limits,/网络共享模式关闭 SQLite WAL 并改轮询/);

 assert.match(a.free_tier_limits,/PWA 不支持离线/);assert.match(a.free_tier_limits,/TestFlight 名额有限/);assert.equal(a.features.opds.value,'unknown');
 assert.match(g.free_tier_limits,/Komga 兼容接口与标准 OPDS 区分/);assert.equal(g.features.podcast.value,'unknown');
});
test('book library data is clean and bilingual',async()=>{
 const result=await build({entryPoints:[new URL('../src/lib/display.ts',import.meta.url).pathname],bundle:true,platform:'node',format:'esm',write:false});
 const {cleanPublicText,formatPriceDisplay}=await import('data:text/javascript;base64,'+Buffer.from(result.outputFiles[0].text).toString('base64'));
 assert.equal(cleanPublicText(c.notes),c.notes);assert(en[c.notes]);
 for(const p of c.products){for(const x of [p.summary,p.price_summary,p.free_tier_limits,...p.prices.map(x=>x.note),...Object.values(p.features).map(x=>x.note)]){assert.equal(cleanPublicText(x),x);assert(en[x],x);assert.doesNotMatch(en[x],/[\u4e00-\u9fff]/);}assert(en[p.latest_release_date_note]);const display=formatPriceDisplay(p,'en');assert.equal(display.summary,en[p.price_summary]);for(const row of display.rows)assert.doesNotMatch(row.plan+row.note+row.price,/[\u4e00-\u9fff]/);}
});
test('library products are searchable by names',async()=>{
 const {prepareSearchIndex,searchCatalog}=await import('../src/lib/search.mjs');
 const idx=prepareSearchIndex(c.products.map(p=>({...p,category_name:c.category_name_zh,category_name_en:'Self-hosted book libraries',summary_en:en[p.summary]})));
 for(const p of c.products)assert.equal(searchCatalog(idx,p.name)[0]?.id,p.id);
});
