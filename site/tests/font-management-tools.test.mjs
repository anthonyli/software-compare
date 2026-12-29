import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createHash} from 'node:crypto';
const read=p=>JSON.parse(fs.readFileSync(new URL('../../'+p,import.meta.url),'utf8'));
const c=read('categories/font-management-tools.json'),en=read('site/src/i18n/font-management-tools-en.json'),logos=read('site/src/lib/product-logo-sources.json'),original=read('site/src/lib/product-logo-original-png.json');
test('Font manager editions distinguish font rights, early access, offline license checks, and original app icons',()=>{
 const [f,r,t,a,g,m]=c.products;
 assert.deepEqual(c.products.map(p=>p.id),['fontbase','rightfont','typeface-font-manager','apple-font-book','font-manager-gtk','maintype']);
 assert.match(f.free_tier_limits,/集合.*元数据，不同步字体文件/);assert.equal(f.prices[1].price,'3');
 assert.match(r.free_tier_limits,/30 天到期须更新/);assert.equal(r.prices[1].price,'59');assert.equal(r.features.offline.value,'partial');
 assert.match(t.free_tier_limits,/许可不可互换/);assert.equal(t.prices[1].price,'44.99');
 assert.match(a.free_tier_limits,/系统保护字体不能停用或删除/);
 assert.equal(g.license,'GPL-3.0');assert.match(g.free_tier_limits,/不适用于独立字体文件/);
 assert.match(m.free_tier_limits,/企业只可评估 30 天/);assert.match(m.free_tier_limits,/离线最多 90 天/);assert.equal(m.prices[2].price,'79');
 for(const p of c.products){
  assert.deepEqual(Object.keys(p.features),c.features.map(x=>x.key));
  if(p.id==='maintype')assert.equal(logos[p.id],'https://www.high-logic.com/images/global/presskit/maintype-icon-windows-512.png');else if(p.id==='typeface-font-manager')assert.equal(logos[p.id],"https://www.dropbox.com/scl/fo/fqmfrt10k55zhj25zzb6d/ALmSpckypXtCjItzu4aGjak?rlkey=nqb78v9bujoh0qjbd36uwm1tt&dl=1");else if(p.id==='font-manager-gtk')assert.equal(logos[p.id],"https://raw.githubusercontent.com/FontManager/font-manager/9758009fd1e9051e45e8facbcf77026221a3c2d2/data/com.github.FontManager.FontManager.svg");else assert.equal(logos[p.id],undefined,p.id);
  assert(p.sources.length>=5);
  for(const str of [p.summary,p.price_summary,p.free_tier_limits,p.latest_release_date_note,...p.prices.map(x=>x.note),...Object.values(p.features).map(x=>x.note)].filter(x=>/[\u4e00-\u9fff]/.test(x))){assert.equal(typeof en[str],'string',str);assert.doesNotMatch(en[str],/[\u4e00-\u9fff]/,str);}
 }
 const hash=createHash('sha256').update(fs.readFileSync(new URL('../public/product-logos/maintype.png',import.meta.url))).digest('hex');
 assert.equal(hash,'640d90e9689759356b3152249409b7629a736ff5305be54004733cca5b62e691');assert.equal(original.maintype,hash);
 assert.match(fs.readFileSync(new URL('../public/licenses/product-logos/maintype.txt',import.meta.url),'utf8'),/press-kit/);
});
test('Font management appears in creative navigation and bilingual search',async()=>{
 assert.match(fs.readFileSync(new URL('../src/config.ts',import.meta.url),'utf8'),/"desktop-publishing", "font-management-tools"/);
 assert.match(en[c.notes],/License metadata is not a compliance determination/);
 assert.match(fs.readFileSync(new URL('../src/pages/c/[slug].astro',import.meta.url),'utf8'),/data-font-management-notes/);
 const {prepareSearchIndex,searchCatalog}=await import('../src/lib/search.mjs');
 const idx=prepareSearchIndex(c.products.map(p=>({...p,category_name:c.category_name_zh,category_name_en:en[c.category_name_zh],summary_en:en[p.summary]})));
 for(const p of c.products)assert.equal(searchCatalog(idx,p.name)[0].id,p.id);
 for(const q of [c.category_name_zh,en[c.category_name_zh]])assert.deepEqual(searchCatalog(idx,q).map(p=>p.id).sort(),c.products.map(p=>p.id).sort());
});
