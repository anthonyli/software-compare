import {test} from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
const read=p=>JSON.parse(fs.readFileSync(new URL('../../'+p,import.meta.url),'utf8'));const c=read('categories/converters.json'),en=read('site/src/i18n/image-optimizers-en.json');
test('image optimizers distinguish optional telemetry, overwrite and license boundaries',()=>{
 const [ca,io]=['caesium','imageoptim'].map(id=>c.products.find(p=>p.id===id));assert.equal(ca.license,'GPL-3.0');assert.equal(io.license,'GPL-2.0-or-later');assert.equal(ca.latest_release,'2.8.5');assert.equal(io.latest_release,'1.9.3');
 assert.match(ca.free_tier_limits,/默认开启可关闭.*输出目录与后缀.*覆盖原图/);assert.match(ca.features.image.note,/TIFF/);assert.equal(ca.features.batch.value,'yes');
 assert.match(io.price_summary,/PNGOUT 不受 GPL 覆盖/);assert.match(io.free_tier_limits,/覆盖文件.*废纸篓.*元数据/);assert.equal(io.features.image.value,'partial');assert.equal(io.features.batch.value,'partial');
 const src=fs.readFileSync(new URL('../src/lib/display.ts',import.meta.url),'utf8');const leak=src.slice(src.indexOf('const LEAK ='),src.indexOf('export const PRICE_CAVEAT'));const fn=src.slice(src.indexOf('export function cleanPublicText'),src.indexOf('export function parseCurrency')).replace('export function','function').replace('(input: string | null | undefined): string','(input)');const clean=new Function(leak+fn+';return cleanPublicText;')();
 for(const p of [ca,io]){assert.deepEqual(Object.keys(p.features),c.features.map(f=>f.key));for(const s of [p.summary,p.price_summary,p.free_tier_limits,...Object.values(p.features).map(x=>x.note)]){assert.equal(clean(s),s);assert(en[s],s);assert.doesNotMatch(en[s],/[\u4e00-\u9fff]/);}}
});
