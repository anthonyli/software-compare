import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {test} from 'node:test';
const read = path => JSON.parse(readFileSync(new URL(path, import.meta.url), 'utf8'));
const a = read('../../categories/screenshot-tools.json').products.find(p => p.id === 'snow-shot');
const b = read('../../data.json').categories.find(c => c.id === 'screen-recorders').products.find(p => p.id === 'snow-shot');
const en = read('../src/i18n/screenshot-tools-en.json');
test('Snow Shot has consistent client, cloud credit and release facts in both categories',()=>{
 for(const k of ['id','open_source','license','pricing_model','price_summary','prices','free_tier_limits','latest_release','latest_release_date','latest_release_date_note','verified_at']) assert.deepEqual(a[k],b[k]);
 assert.equal(a.pricing_model,'免费增值');
 assert.equal(a.latest_release,'1.9.9');
 assert.match(a.free_tier_limits,/每 IP 每月免费 5 次.*文字和图片共用.*各每月免费 10 次/);
 assert.match(a.free_tier_limits,/涉及中文.*4\.8 积分.*10 积分/);
 assert.match(a.free_tier_limits,/18800 积分.*退款扣减.*减免 70%.*减免 20%/);
 assert.deepEqual(a.prices.map(p=>[p.price,p.period]),[['免费',null],['9.90','once'],['29.90','once'],['88.80','once'],['188','once'],['999','once']]);
 for(const p of [a,b]) assert(p.sources.includes('https://snowshot.top/pricing.html'));
 const logo = read('../src/lib/product-logo-sources.json');
 assert.match(logo['snow-shot'],/mg-chao\/snow-apps.*app-icon\.svg/);
});
test('Snow Shot distinguishes ordinary OCR, custom S3 and recording support',()=>{
 assert.equal(a.features.color_picker.value,'yes');
 assert.equal(a.features.ocr.value,'yes');
 assert.equal(a.features.cloud_share.value,'partial');
 assert.deepEqual(a.features.cloud_share,b.features.cloud_share);
 assert.equal(b.features.webcam_overlay.value,'yes');
 assert.equal(b.features.builtin_editor.value,'partial');
 assert.equal(b.features.rec_4k_60fps.value,'partial');
 const src=readFileSync(new URL('../src/lib/display.ts',import.meta.url),'utf8');
 const leak=src.slice(src.indexOf('const LEAK ='),src.indexOf('export const PRICE_CAVEAT'));
 const fn=src.slice(src.indexOf('export function cleanPublicText'),src.indexOf('export function parseCurrency')).replace('export function','function').replace('(input: string | null | undefined): string','(input)');
 const clean = new Function(leak+fn+';return cleanPublicText;')();
 for(const p of [a,b]){
  const fields=[p.summary,p.price_summary,p.free_tier_limits,p.license,p.latest_release_date_note,...p.prices.flatMap(x=>[x.plan,x.note]),p.features.cloud_share.note];
  fields.push(...Object.values(p.features).map(f=>f.note));
  for(const v of fields){assert.equal(clean(v),v);assert(en[v],v);assert.doesNotMatch(en[v],/[\u4e00-\u9fff]/);}
 }
});
