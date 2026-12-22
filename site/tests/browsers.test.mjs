import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const read=p=>JSON.parse(fs.readFileSync(new URL(p,import.meta.url)));
const c=read('../../categories/browsers.json');
const en={...read('../src/i18n/content-en.json'),...read('../src/i18n/public-content-en.json')};
const by=id=>c.products.find(p=>p.id===id);
test('browsers keep human browsers separate from agent tools and retired products',()=>{
 assert.deepEqual(c.products.map(p=>p.id),['chrome','firefox','safari','edge','brave','comet','dia','ego-lite','helium','vivaldi','zen-browser','opera-one','floorp']);
 assert.equal(c.products.length,13);
 for(const p of c.products){assert(p.sources.length>=2);if(['vivaldi','zen-browser'].includes(p.id))assert.equal(p.collected_at,'2026-12-01');else if(['opera-one','dia'].includes(p.id))assert.equal(p.collected_at,'2026-12-05');else if(p.id==='floorp')assert.equal(p.collected_at,'2026-12-06');else if(p.id==='helium')assert.equal(p.collected_at,'2026-11-24');else assert.match(p.collected_at,/^2026-11-(17|18)$/);assert.deepEqual(Object.keys(p.features),c.features.map(f=>f.key));}
});
test('browser pricing and data boundaries remain explicit',()=>{
 assert.match(by('dia').price_summary,/免费但无 AI/);assert.match(by('dia').free_tier_limits,/14 天/);assert.match(by('dia').free_tier_limits,/可选自动充值/);assert.match(by('dia').notes,/30 天/);assert.deepEqual(by('dia').platforms,['macOS','Windows']);
 assert.match(by('chrome').free_tier_limits,/无痕/);assert.equal(by('brave').features.local_model.value,'partial');
 assert.equal(by('firefox').features.actions.value,'unknown');assert.equal(by('safari').open_source,false);
 assert.match(by('comet').notes,/消费者与企业/);
});
test('all browser category Chinese strings have English translations',()=>{
 const strings=x=>typeof x==='string'?[x]:x&&typeof x==='object'?Object.values(x).flatMap(strings):[];
 for(const s of strings(c).filter(s=>/[\u4e00-\u9fff]/.test(s)))assert(en[s],s);
});

test('Vivaldi separates manual tab organization, license scope and usage statistics',()=>{
 const p=by('vivaldi');
 assert.equal(p.open_source,false);
 assert.deepEqual(p.platforms,['Windows','macOS','Linux','Android','iOS']);
 assert.match(en[p.free_tier_limits],/not fully open source.*BSD/);
 assert.match(en[p.notes],/installation identifier.*once every 24 hours/);
 assert.equal(p.features.multi_tab.value,'unknown');
 assert.match(en[p.features.multi_tab.note],/do not establish cross-tab AI context/);
 assert(!read('../../categories/agent-browser-tools.json').products.some(x=>x.id===p.id));
});

test('Zen Browser separates desktop DRM, opening previews and optional Sync',()=>{
 const p=by('zen-browser');
 assert.equal(p.open_source,true);
 assert.equal(p.license,'MPL-2.0');
 assert.deepEqual(p.platforms,['Windows','macOS','Linux']);
 assert.match(en[p.free_tier_limits],/Widevine DRM warning to Windows and macOS/);
 assert.match(en[p.notes],/Firefox Sync is optional/);
 assert.equal(p.features.page_ai.value,'unknown');
 assert.match(en[p.features.page_ai.note],/not AI summarization/);
 assert.equal(p.features.multi_tab.value,'unknown');
});

test('Opera One keeps tab context, navigation and Web AI distinct',()=>{
 const p=by('opera-one');
 assert.equal(p.open_source,false);
 assert.equal(p.features.page_ai.value,'yes');
 assert.equal(p.features.multi_tab.value,'yes');
 assert.match(en[p.features.multi_tab.note], /current Tab Island.*not necessarily every window/);
 assert.equal(p.features.actions.value,'partial');
 assert.match(en[p.features.actions.note], /not clicking in pages or filling forms/);
 assert.equal(p.features.local_model.value,'partial');
 assert.match(en[p.features.local_model.note], /does not make the Opera AI sidebar offline/);
 assert(!read('../../categories/agent-browser-tools.json').products.some(x=>x.id===p.id));
});

test('Floorp keeps manual profile workspaces, optional sync and AI context distinct',()=>{
 const p=by('floorp');
 assert.deepEqual(p.platforms,['Windows','macOS','Linux']);
 assert.equal(p.latest_release,'v12.21.4');
 assert.equal(p.license,'MPL-2.0');
 assert.match(p.notes,/窗口共享工作区和标签.*不等于独立配置.*指定工作区.*不是默认同步全部/);
 assert.match(p.features.multi_tab.note,/四个标签.*不代表 AI/);
 for(const k of ['page_ai','multi_tab','actions','local_model'])assert.equal(p.features[k].value,'unknown');
});
