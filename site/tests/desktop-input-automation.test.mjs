import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const read=p=>JSON.parse(fs.readFileSync(new URL('../../'+p,import.meta.url),'utf8'));
const slug='desktop-input-automation',c=read('categories/'+slug+'.json'),en=read('site/src/i18n/'+slug+'-en.json'),logos=read('site/src/lib/product-logo-sources.json');
test('desktop input automation distinguishes remapping, graphical macros, permissions and purchase limits',()=>{
 const [k,b,m,h,a,n]=c.products;
 assert.deepEqual(c.products.map(p=>p.id),['karabiner-elements','bettertouchtool','keyboard-maestro','hammerspoon-2','autohotkey-v2','kanata']);
 assert.equal(k.pricing_model,'完全免费');assert.match(k.free_tier_limits,/虚拟输入驱动/);
 assert.equal(b.prices[1].price,'15');assert.equal(b.prices[2].price,'25');assert.match(b.free_tier_limits,/45 天全功能试用/);assert.match(b.free_tier_limits,/普通更新源 6.1253/);
 assert.equal(m.prices[1].price,'36');assert.equal(m.prices[2].price,'25');assert.match(m.free_tier_limits,/最多 5 台/);
 assert.match(h.free_tier_limits,/macOS 27\+/);assert.match(h.free_tier_limits,/Lua 仓库.*归档/);
 assert.match(a.free_tier_limits,/Windows 11/);assert.equal(a.features.gui.value,'no');
 assert.match(n.free_tier_limits,/Karabiner 虚拟输入驱动/);assert.equal(n.features.layers.value,'yes');
 assert.match(c.notes,/获授权/);
 for(const p of c.products){
  assert.equal(logos[p.id],p.id==='hammerspoon-2'?"https://raw.githubusercontent.com/Hammerspoon/Hammerspoon2/327fbc50bb63e3e4650d580b07e2f64c495cb29c/Hammerspoon%202/AppIcon.icon/Assets/Logo.svg":undefined);assert.deepEqual(Object.keys(p.features),c.features.map(f=>f.key));assert(p.sources.length>=4);
  for(const v of [p.license,p.summary,p.price_summary,p.free_tier_limits,p.latest_release_date_note,...p.prices.map(x=>x.note),...Object.values(p.features).map(x=>x.note)].filter(x=>x&&/[\u4e00-\u9fff]/.test(x))){assert.equal(typeof en[v],'string',v);assert.doesNotMatch(en[v],/[\u4e00-\u9fff]/,v);}
 }
});
test('desktop input automation grouped after hardware monitor and searchable bilingually',async()=>{
 assert.match(fs.readFileSync(new URL('../src/config.ts',import.meta.url),'utf8'),/"mac-battery-tools", "hardware-system-monitors", "desktop-input-automation"/);
 assert.match(fs.readFileSync(new URL('../src/pages/c/[slug].astro',import.meta.url),'utf8'),/data-desktop-input-automation-notes/);
 const {prepareSearchIndex,searchCatalog}=await import('../src/lib/search.mjs');
 const idx=prepareSearchIndex(c.products.map(p=>({...p,category_name:c.category_name_zh,category_name_en:en[c.category_name_zh],summary_en:en[p.summary]})));
 for(const p of c.products)assert.equal(searchCatalog(idx,p.name)[0].id,p.id);
 for(const q of [c.category_name_zh,en[c.category_name_zh]])assert.deepEqual(searchCatalog(idx,q).map(p=>p.id).sort(),c.products.map(p=>p.id).sort());
});
