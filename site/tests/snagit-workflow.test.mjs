import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const p=JSON.parse(fs.readFileSync(new URL('../../categories/screenshot-tools.json',import.meta.url),'utf8')).products.find(p=>p.id==='snagit');
test('Snagit delay and screenshot library are explicitly documented',()=>{
 for(const key of ['delay_timer','history']) assert.deepEqual(p.features[key],{value:'yes'});
 assert.equal(p.features.ocr.value,'yes');
 assert(p.sources.includes('https://www.techsmith.com/snagit/features/'));
 for(const key of ['pin_to_screen','color_picker']) assert.equal(p.features[key].value,'unknown');
 assert.equal(p.latest_release,'未知');
});

test('Snagit subscription and export limits agree across screenshot and screen recorder listings',()=>{
 const rec=JSON.parse(fs.readFileSync(new URL('../../data.json',import.meta.url),'utf8')).categories.find(c=>c.id==='screen-recorders').products.find(p=>p.id==='snagit');
 const en=JSON.parse(fs.readFileSync(new URL('../src/i18n/screenshot-tools-en.json',import.meta.url),'utf8'));
 for(const key of ['price_summary','prices','free_tier_limits','verified_at'])assert.deepEqual(p[key],rec[key]);
 assert.deepEqual(p.prices.map(x=>[x.price,x.period]),[['39.00','year'],['48.00','year'],['联系销售','year']]);
 assert.equal(p.verified_at,'2026-12-24');
 assert.match(p.free_tier_limits,/15 天全功能评估试用无需绑卡.*不可用于商用或培训/);
 assert.match(p.free_tier_limits,/最多离线 90 天，第 91 天需联网验证/);
 assert.match(p.free_tier_limits,/商务和旧维护订阅支持离线激活.*延后至订阅到期/);
 assert.match(p.free_tier_limits,/本地截图库不会自动删除.*编辑器导出只有有限时间.*\.snagx 批量转成 PNG\/JPG.*MP4\/GIF 可直接复制.*Screencast 云内容另行导出/);
 assert.match(en[p.free_tier_limits],/15-day full-feature evaluation trial.*no credit card.*not for commercial use or training/);
 assert.match(en[p.free_tier_limits],/day 91.*local library captures are not automatically deleted.*limited time.*batch-convert .snagx/);
 const src=fs.readFileSync(new URL('../src/lib/display.ts',import.meta.url),'utf8');const leak=src.slice(src.indexOf('const LEAK ='),src.indexOf('export const PRICE_CAVEAT'));const fn=src.slice(src.indexOf('export function cleanPublicText'),src.indexOf('export function parseCurrency')).replace('export function','function').replace('(input: string | null | undefined): string','(input)');const clean=new Function(leak+fn+';return cleanPublicText;')();
 for(const row of [p,rec]){
  for(const t of [row.price_summary,row.free_tier_limits,...row.prices.map(x=>x.note),row.features.cloud_share.note]){assert.equal(clean(t),t);assert(en[t],t)}
  assert(row.sources.includes('https://support.techsmith.com/hc/en-us/articles/27142747345805'));
 }
});
