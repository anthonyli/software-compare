import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const read=p=>JSON.parse(fs.readFileSync(new URL('../../'+p,import.meta.url),'utf8'));
const c=read('categories/desktop-image-viewers.json'),en=read('site/src/i18n/desktop-image-viewers-en.json'),logos=read('site/src/lib/product-logo-sources.json');
test('Desktop viewers distinguish editions, formats, previews and license limitations',()=>{
 const [ig,q,n,p,f,i,x]=c.products;
 assert.deepEqual(c.products.map(x=>x.id),['imageglass','qview','nomacs','picview','faststone-image-viewer','irfanview','pixea']);
 assert.match(ig.license,/GPL-3.0.*Pro/);assert.match(ig.free_tier_limits,/无需账户或激活/);assert.match(ig.free_tier_limits,/最多 3 用户/);assert.match(ig.free_tier_limits,/不自动续费/);assert.equal(ig.prices[1].price,'14.90');assert.equal(ig.features.commercial.value,'yes');
 assert.equal(q.latest_release,'7.1');assert.match(q.free_tier_limits,/自动构建不等同正式版本/);assert.equal(q.features.raw.value,'unknown');
 assert.equal(n.latest_release,'3.22.6');assert.match(n.free_tier_limits,/当前 macOS 发行包无 Intel 二进制/);assert.equal(n.features.compare.value,'yes');
 assert.deepEqual(p.platforms,['Windows','macOS','Linux（预览）']);assert.match(p.free_tier_limits,/Linux 预览/);assert.match(p.free_tier_limits,/元数据界面只读/);
 assert.equal(f.features.commercial.value,'no');assert.equal(f.prices[1].price,'34.95');assert.match(f.free_tier_limits,/不是 FastStone Capture/);
 assert.equal(i.features.commercial.value,'no');assert.match(i.free_tier_limits,/教育、公益/);assert.equal(i.prices[1].price,'18');
 assert.equal(x.features.commercial.value,'unknown');assert.equal(x.features.batch.value,'partial');assert.match(x.free_tier_limits,/批量编辑最多 3 张/);assert.equal(x.prices[2].price,'14.99');assert.equal(x.prices[2].period,'year');
 for(const p of c.products){assert.deepEqual(Object.keys(p.features),c.features.map(f=>f.key));assert(p.sources.length>=2);if(p.id==='nomacs')assert.equal(logos[p.id],"https://raw.githubusercontent.com/nomacs/nomacs/20c3717e25eeb6a6dab39094e5a621ba8045629c/ImageLounge/nomacs.svg");else if(p.id==='qview')assert.equal(logos[p.id],"https://raw.githubusercontent.com/jurplel/qView/b8b993a5e0433ba7fa066e68d2346cc7dd1a7a8c/dist/linux/hicolor/256x256/apps/com.interversehq.qView.png");else if(p.id==='irfanview')assert.equal(logos[p.id],"https://commons.wikimedia.org/wiki/File:IrfanView_Logo.png");else assert(!logos[p.id]);for(const s of [p.license,p.summary,p.free_tier_limits,p.price_summary,p.latest_release_date_note,...p.prices.map(x=>x.note),...Object.values(p.features).map(x=>x.note)].filter(v=>/[\u4e00-\u9fff]/.test(v))){assert.equal(typeof en[s],'string',s);assert.doesNotMatch(en[s],/[\u4e00-\u9fff]/,s);}}
});
test('Desktop viewers have a bilingual route and exact product search',async()=>{
 assert.match(fs.readFileSync(new URL('../src/config.ts',import.meta.url),'utf8'),/"photo-management", "desktop-image-viewers", "desktop-publishing", "font-management-tools"/);
 assert.match(fs.readFileSync(new URL('../src/pages/c/[slug].astro',import.meta.url),'utf8'),/data-desktop-image-viewers-notes/);
 const {prepareSearchIndex,searchCatalog}=await import('../src/lib/search.mjs');
 const idx=prepareSearchIndex(c.products.map(p=>({...p,category_name:c.category_name_zh,category_name_en:en[c.category_name_zh],summary_en:en[p.summary]})));
 for(const p of c.products)assert.equal(searchCatalog(idx,p.name)[0].id,p.id);
 for(const q of [c.category_name_zh,en[c.category_name_zh]])assert.deepEqual(searchCatalog(idx,q).map(p=>p.id).sort(),c.products.map(p=>p.id).sort());
});
