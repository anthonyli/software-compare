import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const c=JSON.parse(fs.readFileSync(new URL('../../categories/screenshot-tools.json',import.meta.url),'utf8'));
for(const [id,key,source] of [
 ['flameshot','pin_to_screen','https://github.com/flameshot-org/flameshot/blob/f4f2e4e879f0e9b4cb7efb59f6b3f44ed05b1843/src/tools/pin/pintool.cpp'],
 ['sharex','history','https://github.com/ShareX/ShareX/blob/08bfff15e748a945944e609aca7faffbe888c7af/ShareX/TaskHelpers.cs'],
])test(`${id} ${key} is verified with fixed official source`,()=>{
 const p=c.products.find(p=>p.id===id);assert.deepEqual(p.features[key],{value:'yes'});assert(p.sources.includes(source));
});

test('PicPick stable release, OCR privacy and sale snapshot stay distinct from beta and ongoing pricing',()=>{
 const p=c.products.find(p=>p.id==='picpick');
 assert.equal(p.latest_release,'7.8.0');assert.equal(p.latest_release_date,'2026-12-18');
 for(const k of ['scrolling_capture','ocr','pin_to_screen','history'])assert.equal(p.features[k].value,'yes');
 assert.match(p.features.ocr.note,/Windows 10 1903\+.*Google Cloud Vision 会发送/);
 assert.match(p.free_tier_limits,/当前大版本内更新.*不承诺所有未来大版本免费/);
 assert.deepEqual(p.prices.slice(1).map(x=>[x.price,x.period]),[['30','year'],['59','lifetime'],['235','lifetime']]);
 for(const p1 of p.prices.slice(2))assert.match(p1.note,/12 月 31 日/);
 assert.equal(p.verified_at,'2026-12-24');
 assert(p.sources.includes('https://picpick.app/en/help/capture/'));
});

test('CleanShot annual total and cloud soft limits agree across screenshot and recorder listings',()=>{
 const d=JSON.parse(fs.readFileSync(new URL('../../data.json',import.meta.url),'utf8'));
 const a=c.products.find(p=>p.id==='cleanshot-x'), b=d.categories.find(c=>c.id==='screen-recorders').products.find(p=>p.id==='cleanshot-x');
 for(const key of ['price_summary','free_tier_limits','prices','verified_at'])assert.deepEqual(a[key],b[key]);
 assert.deepEqual(a.prices.map(x=>[x.price,x.period]),[['35','lifetime'],['120','year']]);
 assert.match(a.free_tier_limits,/Basic 5 GB 带宽及 300 次上传，Pro 100 GB 及 3000 次上传/);
 assert.match(a.free_tier_limits,/不是硬封禁阈值/);
 assert.deepEqual(a.features.cloud_share,b.features.cloud_share);
 for(const p of [a,b])assert(p.sources.includes('https://cleanshot.com/fair-use'));
 const en=JSON.parse(fs.readFileSync(new URL('../src/i18n/screenshot-tools-en.json',import.meta.url),'utf8'));
 const p=c.products.find(p=>p.id==='picpick');
 const src=fs.readFileSync(new URL('../src/lib/display.ts',import.meta.url),'utf8');const leak=src.slice(src.indexOf('const LEAK ='),src.indexOf('export const PRICE_CAVEAT'));const fn=src.slice(src.indexOf('export function cleanPublicText'),src.indexOf('export function parseCurrency')).replace('export function','function').replace('(input: string | null | undefined): string','(input)');const clean=new Function(leak+fn+';return cleanPublicText;')();
 for(const text of [a.price_summary,a.free_tier_limits,a.features.cloud_share.note,...a.prices.map(x=>x.note),p.price_summary,p.free_tier_limits,p.summary,p.latest_release_date_note,...p.prices.slice(1).map(x=>x.note),...['scrolling_capture','ocr','pin_to_screen','history'].map(k=>p.features[k].note)]){
  assert.equal(clean(text),text);assert(en[text],text);assert.doesNotMatch(en[text],/[\u4e00-\u9fff]/);
 }
});
