import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {build} from 'esbuild';
const read=p=>JSON.parse(fs.readFileSync(new URL('../../'+p,import.meta.url),'utf8'));
const c=read('categories/ebook-readers.json'),en=read('site/src/i18n/ebook-readers-en.json');
const [a,k,r,f,t,s]=c.products;
const old=read('categories/pdf-tools.json').products.find(p=>p.id==='sumatra-pdf');
test('ebook catalog distinguishes cloud caps, device compatibility, LCP and release channels',()=>{
 assert.deepEqual(c.products.map(p=>p.id),['calibre','koreader','readest','foliate','thorium-reader','sumatra-pdf']);
 for(const p of c.products){assert.deepEqual(Object.keys(p.features),c.features.map(x=>x.key));assert(p.sources.length>=3);}
 assert.match(a.free_tier_limits,/不是 calibre 原生移动客户端/);assert.match(k.free_tier_limits,/不等于内置完整双向批注/);
 assert.match(r.free_tier_limits,/最多 3 同步设备/);assert.match(r.free_tier_limits,/扩容不等于解锁自选云/);assert.deepEqual(r.prices.slice(1,5).map(x=>x.price),['4.99','49.99','9.99','99.99']);
 assert.match(f.free_tier_limits,/不是内置自动多端云同步/);assert.match(t.free_tier_limits,/额外生产级解密组件不在开源仓库/);assert.match(t.free_tier_limits,/无法退出启动通知/);
 assert.equal(s.id,old.id);assert.equal(s.github_url,old.github_url);assert.deepEqual(old.platforms,['Windows','macOS','Linux']);assert.deepEqual(s.platforms,old.platforms);assert.match(old.free_tier_limits,/Mac 26\.12\.19.*Linux 26\.12\.22/);assert.equal(old.latest_release,'3.6.1');assert.equal(old.features.form_fill.value,'partial');assert.equal(old.features.annotate.value,'yes');
});
test('public ebook and revised PDF notes remain bilingual',async()=>{
 const result=await build({entryPoints:[new URL('../src/lib/display.ts',import.meta.url).pathname],bundle:true,platform:'node',format:'esm',write:false});
 const {cleanPublicText,formatPriceDisplay}=await import('data:text/javascript;base64,'+Buffer.from(result.outputFiles[0].text).toString('base64'));
 assert.equal(cleanPublicText(c.notes),c.notes);assert(en[c.notes]);
 for(const p of c.products){for(const x of [p.summary,p.price_summary,p.free_tier_limits,...p.prices.map(x=>x.note),...Object.values(p.features).map(x=>x.note)]){assert.equal(cleanPublicText(x),x);assert(en[x],x);assert.doesNotMatch(en[x],/[\u4e00-\u9fff]/);}if(p.latest_release_date_note)assert(en[p.latest_release_date_note]);const display=formatPriceDisplay(p,'en');assert.equal(display.summary,en[p.price_summary]);for(const row of display.rows)assert.doesNotMatch(row.plan+row.note+row.price,/[\u4e00-\u9fff]/);}
 for(const x of [old.summary,old.free_tier_limits,old.latest_release_date_note,old.features.annotate.note]){assert(en[x]);assert.equal(cleanPublicText(x),x);}
});
test('Sumatra has one product identity in two categories; search preserves all six names',async()=>{
 const {prepareSearchIndex,searchCatalog}=await import('../src/lib/search.mjs');
 const idx=prepareSearchIndex([...c.products.map(p=>({...p,category_name:c.category_name_zh,category_name_en:'E-book readers and library management',summary_en:en[p.summary]})),{...old,category_name:'PDF 工具',category_name_en:'PDF tools'}]);
 for(const p of c.products)assert(searchCatalog(idx,p.name).some(x=>x.id===p.id));assert.equal(new Set([s.id,old.id]).size,1);
});
