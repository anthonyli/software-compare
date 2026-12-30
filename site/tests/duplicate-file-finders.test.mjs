import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const read=p=>JSON.parse(fs.readFileSync(new URL('../../'+p,import.meta.url),'utf8'));
const c=read('categories/duplicate-file-finders.json'),en=read('site/src/i18n/duplicate-file-finders-en.json'),logos=read('site/src/lib/product-logo-sources.json');
test('fill duplicate-search coverage without confusing similarity, safety, and paid cleanup',()=>{
 const [cz,du,fd,a,g,n]=c.products;
 assert.deepEqual(c.products.map(p=>p.id),['czkawka','dupeguru','fdupes','alldup','gemini-2','nektony-duplicate-file-finder','fclones']);
 assert.match(cz.free_tier_limits,/正式版 12.0.2.*GPL-3.0-only.*master.*MIT/);assert.match(cz.free_tier_limits,/不是逐字节复核/);
 assert.equal(du.latest_release,'4.3.1');assert.equal(du.maintenance_status,'停滞');
 assert.match(fd.free_tier_limits,/重复传入同一目录或跟随符号链接会导致数据丢失/);assert.equal(fd.features.recoverable.value,'no');assert.equal(fd.features.hardlink.value,'no');
 assert.match(a.free_tier_limits,/个人及企业可免费使用/);assert.equal(a.features.content.value,'yes');
 assert.match(g.free_tier_limits,/500 MB，不是每月额度/);assert.match(g.free_tier_limits,/Finder 手动删除/);assert.equal(g.features.hardlink.value,'paid');assert.equal(g.prices[1].price,'19.99');
 assert.match(n.free_tier_limits,/官网版本提供 2 天全功能试用/);assert.match(n.free_tier_limits,/一次性 \$25.99/);assert.equal(n.prices[2].price,'14.99');
 for(const p of c.products){
  assert.deepEqual(Object.keys(p.features),c.features.map(x=>x.key));assert(p.sources.length>=4);
  for(const s of [p.license,p.summary,p.price_summary,p.free_tier_limits,p.latest_release_date_note,...p.prices.map(x=>x.note),...Object.values(p.features).map(x=>x.note)].filter(x=>/[\u4e00-\u9fff]/.test(x))){assert.equal(typeof en[s],'string',s);assert.doesNotMatch(en[s],/[\u4e00-\u9fff]/,s);}
 }
 assert.match(c.notes,/硬链接共享同一数据/);assert.match(en[c.notes],/Hard links share data/);
 const legacy=read('docs/research/taxonomy-1962/cleaners.json');
 const czOld=legacy.products.find(x=>x.id==='czkawka');
 assert.equal(czOld.sources.filter(s=>s.endsWith('/Cargo.toml')&&s.includes('/12.0.2/')).length,4);
 assert.match(czOld.latest_release_date_note,/开发分支后来声明 MIT/);
 assert(legacy.products.some(p=>p.id==='dupeguru'));assert(logos.czkawka);assert(logos.dupeguru);
 for(const p of [fd,a,g]) assert.equal(logos[p.id],undefined);
 assert.equal(logos[n.id],'https://nektony.com/downloads/presskits/press-kit_duplicate-file-finder.zip');
});
test('category has bilingual grouping and exact product search',async()=>{
 assert.match(fs.readFileSync(new URL('../src/config.ts',import.meta.url),'utf8'),/"disk-space-analyzers", "duplicate-file-finders", "mac-utilities"/);
 assert.match(fs.readFileSync(new URL('../src/pages/c/[slug].astro',import.meta.url),'utf8'),/data-duplicate-file-notes/);
 const {prepareSearchIndex,searchCatalog}=await import('../src/lib/search.mjs');
 const idx=prepareSearchIndex(c.products.map(p=>({...p,category_name:c.category_name_zh,category_name_en:en[c.category_name_zh],summary_en:en[p.summary]})));
 for(const p of c.products)assert.equal(searchCatalog(idx,p.name)[0].id,p.id);
 for(const q of [c.category_name_zh,en[c.category_name_zh]])assert.deepEqual(searchCatalog(idx,q).map(p=>p.id).sort(),c.products.map(p=>p.id).sort());
});
