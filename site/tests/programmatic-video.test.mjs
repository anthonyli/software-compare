import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const read=p=>JSON.parse(fs.readFileSync(new URL('../../'+p,import.meta.url),'utf8'));
const c=read('categories/programmatic-video.json'),en=read('site/src/i18n/programmatic-video-en.json'),logos=read('site/src/lib/product-logo-sources.json');
test('Programmatic video tools distinguish code license, AI credits, render APIs and privacy',()=>{
 const [r,h,m,man,re,raea]=c.products;
 assert.deepEqual(c.products.map(x=>x.id),['remotion','hyperframes','motion-canvas','manim-community','revideo','raea']);
 assert.equal(r.open_source,false);assert.equal(r.features.free_commercial.value,'partial');assert.match(r.free_tier_limits,/升级 5.0/);assert.match(r.features.local_render.note,/遥测不能关闭/);
 assert.equal(h.open_source,true);assert.match(h.free_tier_limits,/每月 3 个/);assert.match(h.free_tier_limits,/无云导出/);assert.equal(h.prices.find(x=>x.plan==='Max').price,'59');
 assert.equal(m.features.headless_render.value,'partial');assert.equal(m.features.audio.value,'partial');assert.equal(m.features.browser_player.value,'yes');
 assert.match(man.free_tier_limits,/透明 MP4 不支持/);assert.equal(man.features.browser_player.value,'unknown');
 assert.equal(raea.open_source,false);assert.equal(raea.license,'FSL-1.1-ALv2');assert.equal(raea.features.free_commercial.value,'partial');assert.equal(raea.features.browser_player.value,'unknown');assert.match(raea.free_tier_limits,/每个版本在首次提供两年后/);assert.match(raea.free_tier_limits,/RAEA_OFFLINE=1/);assert.deepEqual(raea.prices.map(p=>p.price),['免费','15','99']);
 assert.equal(re.latest_release,null);assert.match(re.free_tier_limits,/DISABLE_TELEMETRY=true/);assert.equal(re.features.headless_render.value,'yes');
 for(const p of c.products){
  assert.deepEqual(Object.keys(p.features),c.features.map(x=>x.key));assert.equal(p.archived,false);assert.equal(logos[p.id],p.id==='manim-community'?"https://docs.manim.community/en/stable/_images/ManimCELogo-1.png":p.id==='raea'?'https://raea.io/press/logos/cat-black.svg':undefined,p.id);
  assert(p.sources.length>=5);
  for(const str of [p.summary,p.price_summary,p.free_tier_limits,p.latest_release_date_note,...p.prices.map(x=>x.note),...Object.values(p.features).map(x=>x.note)].filter(x=>/[\u4e00-\u9fff]/.test(x))){
   assert.equal(typeof en[str],'string',str);assert.doesNotMatch(en[str],/[\u4e00-\u9fff]/,str);
  }
 }
});
test('Programmatic video is a searchable distinct bilingual category',async()=>{
 assert.match(fs.readFileSync(new URL('../src/config.ts',import.meta.url),'utf8'),/"animation-2d", "programmatic-video", "compositing"/);
 assert.match(en[c.notes],/local rendering does not imply no telemetry/);
 assert.match(fs.readFileSync(new URL('../src/pages/c/[slug].astro',import.meta.url),'utf8'),/data-programmatic-video-notes/);
 const {prepareSearchIndex,searchCatalog}=await import('../src/lib/search.mjs');
 const idx=prepareSearchIndex(c.products.map(p=>({...p,category_name:c.category_name_zh,category_name_en:en[c.category_name_zh],summary_en:en[p.summary]})));
 for(const p of c.products)assert.equal(searchCatalog(idx,p.name)[0].id,p.id);
 for(const q of [c.category_name_zh,en[c.category_name_zh]])assert.deepEqual(searchCatalog(idx,q).map(p=>p.id).sort(),c.products.map(p=>p.id).sort());
});
