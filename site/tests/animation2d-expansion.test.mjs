import {test} from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
const cat=JSON.parse(fs.readFileSync(new URL('../../categories/animation-2d.json',import.meta.url)));const en=JSON.parse(fs.readFileSync(new URL('../src/i18n/content-en.json',import.meta.url)));
test('hand-drawn additions preserve evidence, old dates and unverified capabilities',()=>{
 for(const id of ['pencil2d','tahoma2d']){const p=cat.products.find(p=>p.id===id);assert(p);assert.equal(p.collected_at,'2026-11-14');assert(p.sources.length>=3);assert.deepEqual(Object.keys(p.features).sort(),cat.features.map(f=>f.key).sort());for(const s of [p.summary,p.price_summary,p.free_tier_limits,...Object.values(p.features).map(f=>f.note)])if(/[\u4e00-\u9fff]/.test(s))assert(en[s],s);}
 const p=cat.products.find(p=>p.id==='pencil2d');assert.equal(p.features.bone_animation.value,'unknown');assert.equal(p.features.node_effects.value,'unknown');assert.match(cat.products.find(p=>p.id==='tahoma2d').free_tier_limits,/Intel/);
 assert.equal(cat.products.find(p=>p.id==='synfig').collected_at,'2026-11-13');assert.equal(cat.products.find(p=>p.id==='opentoonz').collected_at,'2026-11-15');assert(!cat.products.some(p=>p.id==='enve'));
});

test('Moho distinguishes Debut and Pro assets, rigging, and trial limits',()=>{
 const p=cat.products.find(p=>p.id==='moho');assert(p);
 assert.equal(p.open_source,false);assert.equal(p.license,'Proprietary');
 assert.deepEqual(p.platforms,['Windows','macOS']);
 assert.deepEqual(Object.values(p.features).map(f=>f.value),['yes','yes','yes','unknown']);
 assert.deepEqual(p.prices.map(r=>[r.plan,r.price,r.currency,r.period]),[['Moho Debut 14','59.99','USD','一次性'],['Moho Pro 14','399.99','USD','一次性']]);
 assert.match(p.free_tier_limits,/15 天，提交邮箱可再延长 15 天.*不能导入外部格式.*导出为其他格式.*Demo Mode 水印.*Apple Silicon.*14[.]5[.]1/);
 assert.match(p.features.raster_animation.note,/最多导入 10 个 PSD 图层.*不将导入素材动画视为原生位图逐帧绘画/);
 assert.match(p.features.bone_animation.note,/2 个 Smart Bones 和 1 个网格/);
 assert.match(p.features.node_effects.note,/未确认通用节点式特效图/);
 const source=fs.readFileSync(new URL('../src/lib/display.ts',import.meta.url),'utf8');
 const leak=source.slice(source.indexOf('const LEAK ='),source.indexOf('export const PRICE_CAVEAT'));
 const fn=source.slice(source.indexOf('export function cleanPublicText'),source.indexOf('export function parseCurrency')).replace('export function','function').replace('(input: string | null | undefined): string','(input)');
 const clean=new Function(leak+fn+';return cleanPublicText;')();
 for(const raw of [p.summary,p.pricing_model,p.price_summary,p.free_tier_limits,...p.prices.map(r=>r.note),...Object.values(p.features).map(f=>f.note)]){const key=clean(raw);assert(key);assert(en[key],key);assert.doesNotMatch(en[key],/[\u4e00-\u9fff]/);}
});

test('Rive separates editor exports, CLI limits and runtime licensing',()=>{
 const p=cat.products.find(p=>p.id==='rive');
 assert(p);
 assert.deepEqual(p.platforms,['Web','macOS','Windows']);
 assert.equal(p.open_source,false);
 assert.equal(p.license,'Proprietary');
 assert.match(p.price_summary,/开场画面.*MIT 许可仅覆盖开源运行时/);
 assert.match(p.free_tier_limits,/编辑器导出次数不限.*CLI 本地.*每 UTC 月 50 次.*暂停 CLI 发布和推送至重置/);
 assert.equal(p.features.raster_animation.value,'partial');
 assert.equal(p.features.node_effects.value,'unknown');
 const delta=JSON.parse(fs.readFileSync(new URL('../src/i18n/animation-2d-en.json',import.meta.url)));
 for(const s of [p.pricing_model,p.price_summary,p.free_tier_limits,p.summary,...Object.values(p.features).map(f=>f.note)]) {
  assert(delta[s],s);
  assert.doesNotMatch(delta[s],/[\u4e00-\u9fff]/);
 }
});

test('Lottie Creator separates format, private upload, and public library download limits',()=>{
 const p=cat.products.find(p=>p.id==='lottie-creator');
 assert(p);
 assert.deepEqual(p.platforms,['Web']);
 assert.equal(p.open_source,false);
 assert.match(p.summary,/普通 Lottie JSON 不携带状态机.*dotLottie 和兼容播放器/);
 assert.match(p.free_tier_limits,/20 MB.*5 次私有上传和 5 次公共库下载.*不按月重置.*不计私有上传.*不等于自制作品的导出限额/);
 assert.equal(p.features.bone_animation.value,'unknown');
 assert.equal(p.features.node_effects.value,'unknown');
 assert.match(p.price_summary,/免费方案的可用性未确认.*不是 Creator 编辑器授权/);
});

test('RoughAnimator separates hand drawn raster animation and per-platform purchases', () => {
 const en = JSON.parse(fs.readFileSync(new URL('../src/i18n/animation-2d-en.json', import.meta.url), 'utf8'));
 const products = cat.products.filter(p => p.id === 'roughanimator');
 assert.equal(products.length, 1);
 const [p] = products;
 assert.deepEqual(Object.values(p.features).map(f => f.value), ['no','yes','unknown','unknown']);
 assert.equal(p.prices.length, 4);
 for (const price of p.prices) assert.deepEqual([price.price,price.currency,price.period], ['7.99','USD','一次性']);
 assert.match(en[p.price_summary], /Buy each operating-system version separately/);
 assert.match(en[p.features.raster_animation.note], /does not generate in-between frames/);
 for (const s of [p.summary, p.price_summary, p.free_tier_limits, ...p.prices.map(x => x.note), ...Object.values(p.features).map(x => x.note)]) assert(en[s], s);
});
