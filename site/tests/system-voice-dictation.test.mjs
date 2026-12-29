import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const read=p=>JSON.parse(fs.readFileSync(new URL('../../'+p,import.meta.url),'utf8'));
const c=read('categories/system-voice-dictation.json'),en=read('site/src/i18n/system-voice-dictation-en.json'),logos=read('site/src/lib/product-logo-sources.json');
test('System dictation distinguishes local speech, cloud postprocessing, allowances and license scope',()=>{
 const [w,s,a,v,h,t]=c.products;
 assert.deepEqual(c.products.map(p=>p.id),['wispr-flow','superwhisper','aqua-voice','voiceink','handy','typewhisper']);
 assert.match(w.free_tier_limits,/2,000 词、硬上限 5,000 词/);assert.equal(w.features.offline.value,'no');
 assert.match(s.free_tier_limits,/一次性 3,000 词/);assert.equal(s.features.offline.value,'yes');assert.equal(s.features.ai_format.value,'paid');
 assert.match(a.free_tier_limits,/不是每月续发/);assert.equal(a.features.offline.value,'no');assert.equal(a.features.realtime.value,'paid');assert.equal(a.features.dictionary.value,'paid');assert.match(a.free_tier_limits,/Max 或 Business/);
 assert.match(v.free_tier_limits,/不含在 Mac 许可证内/);assert.equal(v.prices[4].price,'169');
 assert.match(h.free_tier_limits,/关闭云后处理/);assert.equal(h.license,'MIT');
 assert.match(t.free_tier_limits,/内部商业工作/);assert.equal(t.license,'GPL-3.0-or-later');
 for(const p of c.products){
  assert.deepEqual(Object.keys(p.features),c.features.map(x=>x.key));if(p.id==='wispr-flow')assert.equal(logos[p.id],"https://cdn.prod.website-files.com/682f84b3838c89f8ff7667db/68d427c7c5f98194a1c53c61_logo-symbol-dark.png");else assert.equal(logos[p.id],undefined,p.id);assert(p.sources.length>=5);
  for(const str of [p.summary,p.price_summary,p.free_tier_limits,p.latest_release_date_note,...p.prices.map(x=>x.note),...Object.values(p.features).map(x=>x.note)].filter(x=>/[\u4e00-\u9fff]/.test(x))){assert.equal(typeof en[str],'string',str);assert.doesNotMatch(en[str],/[\u4e00-\u9fff]/,str);}
 }
});
test('Distinct bilingual system dictation category and product search',async()=>{
 assert.match(fs.readFileSync(new URL('../src/config.ts',import.meta.url),'utf8'),/"chinese-input-methods", "system-voice-dictation", "rss-readers"/);
 assert.match(en[c.notes],/Local recognition does not imply local editing/);
 assert.match(fs.readFileSync(new URL('../src/pages/c/[slug].astro',import.meta.url),'utf8'),/data-system-voice-dictation-notes/);
 const {prepareSearchIndex,searchCatalog}=await import('../src/lib/search.mjs');
 const idx=prepareSearchIndex(c.products.map(p=>({...p,category_name:c.category_name_zh,category_name_en:en[c.category_name_zh],summary_en:en[p.summary]})));
 for(const p of c.products)assert.equal(searchCatalog(idx,p.name)[0].id,p.id);
 for(const q of [c.category_name_zh,en[c.category_name_zh]])assert.deepEqual(searchCatalog(idx,q).map(p=>p.id).sort(),c.products.map(p=>p.id).sort());
});
