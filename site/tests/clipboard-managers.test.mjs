import {test} from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';const read=p=>JSON.parse(fs.readFileSync(new URL(p,import.meta.url)));test('clipboard catalog preserves platform and privacy limits',()=>{const d=read('../../categories/clipboard-managers.json'),en=read('../src/i18n/content-en.json');assert.deepEqual(d.products.map(p=>p.id),['copyq','maccy','ditto','paste-app','pastepal']);assert.equal(d.products[0].license,'GPL-3.0-or-later');assert.equal(d.products[1].license,'MIT');assert.match(d.products[0].free_tier_limits,/macOS 13/);assert.match(d.products[1].free_tier_limits,/Sonoma 14/);for(const p of d.products.slice(0,3)){assert.equal(p.features.cross_device.value,p.id==='ditto'?'partial':'unknown');for(const s of [p.summary,p.free_tier_limits,p.price_summary,p.pricing_model])assert(en[s]);}for(const f of d.features)assert(en[f.label]);});

test('Paste and PastePal document different trial, pricing, capture and sync limits',()=>{
 const d=read('../../categories/clipboard-managers.json'),tr=read('../src/i18n/clipboard-paid-en.json');
 const paste=d.products.find(p=>p.id==='paste-app'),pal=d.products.find(p=>p.id==='pastepal');
 for(const p of [paste,pal]){
  assert.equal(p.open_source,false);assert.equal(p.license,'Proprietary');assert.equal(p.verified_at,'2026-12-24');
  assert.deepEqual(Object.keys(p.features).sort(),d.features.map(f=>f.key).sort());assert(p.sources.length>=6);
  const src=fs.readFileSync(new URL('../src/lib/display.ts',import.meta.url),'utf8');
  const leak=src.slice(src.indexOf('const LEAK ='),src.indexOf('export const PRICE_CAVEAT'));
  const fn=src.slice(src.indexOf('export function cleanPublicText'),src.indexOf('export function parseCurrency')).replace('export function','function').replace('(input: string | null | undefined): string','(input)');
  const clean=new Function(leak+fn+';return cleanPublicText;')();
  for(const raw of [p.summary,p.free_tier_limits,p.price_summary,p.pricing_model,...p.prices.flatMap(x=>[x.plan,x.note]),...Object.values(p.features).map(f=>f.note)]){const key=clean(raw);assert.equal(key,raw);assert(tr[key],key);assert.doesNotMatch(tr[key],/[\u4e00-\u9fff]/);}
 }
 assert.deepEqual(paste.prices.map(x=>[x.price,x.period]),[['3.99','month'],['29.99','year'],['89.99','once'],['59.99','year']]);
 assert.match(paste.free_tier_limits,/无需信用卡.*不会自动扣款.*至少提前 24 小时.*继续使用需付费/);
 assert.match(paste.free_tier_limits,/iPhone 普通后台无法监听/);
 assert.match(paste.features.scripting.note,/MCP.*访问令牌.*模型服务/);
 assert.deepEqual(pal.prices.map(x=>[x.price,x.period]),[['14.99','once'],['14.99','once']]);
 assert.match(pal.price_summary,/独立 Mac 版.*不含移动版和 iCloud 同步/);
 assert.match(pal.free_tier_limits,/免费粘贴次数上限未获明确说明.*3 天全功能试用.*免费模式/);
 assert.match(pal.free_tier_limits,/iOS 普通后台不能监听.*完整访问权限/);
 assert.equal(pal.features.cross_device.value,'partial');assert.match(pal.features.cross_device.note,/Finder.*不在该范围/);
 assert.match(pal.features.scripting.note,/MCP 付费档与权限粒度未确认/);
});
