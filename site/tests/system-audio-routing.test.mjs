import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const read=p=>JSON.parse(fs.readFileSync(new URL('../../'+p,import.meta.url),'utf8'));
const slug='system-audio-routing',c=read('categories/'+slug+'.json'),en=read('site/src/i18n/'+slug+'-en.json'),logos=read('site/src/lib/product-logo-sources.json');
test('audio routing distinguishes virtual devices, sound controls, commercial trials and recording',()=>{
 const [b,l,s,v,m,p,j]=c.products;
 assert.deepEqual(c.products.map(p=>p.id),['blackhole-audio','rogue-amoeba-loopback','rogue-amoeba-soundsource','vb-cable','voicemeeter','pipewire','jack2']);
 assert.match(b.license,/GPL-3.0/);assert.equal(b.features.record.value,'no');assert.equal(b.features.mix.value,'partial');
 assert.equal(l.prices[1].price,'99');assert.match(l.free_tier_limits,/64 通道/);assert.equal(l.features.record.value,'no');assert.match(l.price_summary,/20 分钟/);
 assert.equal(s.prices[1].price,'49');assert.equal(s.features.virtual_input.value,'no');assert.equal(s.features.virtual_output.value,'yes');assert.match(s.free_tier_limits,/Output Groups/);
 assert.match(v.free_tier_limits,/A\+B\/C\+D 为捐赠后下载/);assert.match(m.free_tier_limits,/Potato 为激活码 Donationware/);assert.equal(m.features.record.value,'partial');
 assert.match(p.license,/MIT.*LGPL\/GPL/);assert.match(p.free_tier_limits,/正式发布时间未核/);assert.match(j.free_tier_limits,/正式发行较旧/);
 assert.match(c.notes,/不等于自身录音/);
 for(const pro of c.products){
  assert.deepEqual(Object.keys(pro.features),c.features.map(f=>f.key));assert(pro.sources.length>=4);
  for(const v of [pro.license,pro.summary,pro.price_summary,pro.free_tier_limits,pro.latest_release_date_note,...pro.prices.flatMap(x=>[x.note]),...Object.values(pro.features).map(x=>x.note)].filter(x=>/[\u4e00-\u9fff]/.test(x))){assert.equal(typeof en[v],'string',v);assert.doesNotMatch(en[v],/[\u4e00-\u9fff]/,v);}
  if([l.id,s.id].includes(pro.id)){assert.match(logos[pro.id],/rogueamoeba\.com\/global\/images\/icons\/1024/);assert(fs.existsSync(new URL('../public/product-logos/'+pro.id+'.webp',import.meta.url)));assert(fs.existsSync(new URL('../public/licenses/product-logos/'+pro.id+'.txt',import.meta.url)));}else if(pro.id==="pipewire") assert.equal(logos[pro.id],"https://gitlab.freedesktop.org/pipewire/pipewire-org/-/raw/d83949e0c503f6688ede97aaa17ec9837abd0d7e/apple-touch-icon.png");else assert(!logos[pro.id]);
 }
});
test('audio routing is grouped after recording, localized, and discoverable in search',async()=>{
 assert.match(fs.readFileSync(new URL('../src/config.ts',import.meta.url),'utf8'),/"audio-recorders", "system-audio-routing", "transcription-tools"/);
 assert.match(fs.readFileSync(new URL('../src/pages/c/[slug].astro',import.meta.url),'utf8'),/data-system-audio-routing-notes/);
 const {prepareSearchIndex,searchCatalog}=await import('../src/lib/search.mjs');
 const idx=prepareSearchIndex(c.products.map(p=>({...p,category_name:c.category_name_zh,category_name_en:en[c.category_name_zh],summary_en:en[p.summary]})));
 for(const p of c.products) assert.equal(searchCatalog(idx,p.name)[0].id,p.id);
 for(const q of [c.category_name_zh,en[c.category_name_zh]]) assert.deepEqual(searchCatalog(idx,q).map(p=>p.id).sort(),c.products.map(p=>p.id).sort());
});
