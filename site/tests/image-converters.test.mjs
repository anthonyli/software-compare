import {test} from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
const read=p=>JSON.parse(fs.readFileSync(new URL('../../'+p,import.meta.url),'utf8'));const c=read('categories/converters.json'),en=read('site/src/i18n/image-converters-en.json');
test('XnConvert and Squoosh distinguish commercial license, batching and local data processing',()=>{
 const [xn,sq]=['xnconvert','squoosh'].map(id=>c.products.find(p=>p.id===id));assert.equal(xn.open_source,false);assert.equal(sq.license,'Apache-2.0');assert.equal(xn.prices[0].price,'15');assert.equal(xn.prices[0].period,null);
 assert.match(xn.price_summary,/公司使用需购买许可.*EUR 15/);assert.match(xn.free_tier_limits,/本地离线、不上传文件.*在线转换器为另一入口/);assert.equal(xn.features.batch.value,'yes');assert.equal(xn.features.document.value,'partial');
 assert.match(sq.free_tier_limits,/Google Analytics.*压缩前后文件大小.*CLI 和 libsquoosh 已停止积极维护/);assert.equal(sq.features.batch.value,'no');assert.equal(sq.latest_release,null);
 const src=fs.readFileSync(new URL('../src/lib/display.ts',import.meta.url),'utf8');const leak=src.slice(src.indexOf('const LEAK ='),src.indexOf('export const PRICE_CAVEAT'));const fn=src.slice(src.indexOf('export function cleanPublicText'),src.indexOf('export function parseCurrency')).replace('export function','function').replace('(input: string | null | undefined): string','(input)');const clean=new Function(leak+fn+';return cleanPublicText;')();
 for(const p of [xn,sq]){assert.deepEqual(Object.keys(p.features),c.features.map(f=>f.key));for(const s of [p.summary,p.price_summary,p.free_tier_limits,...p.prices.map(x=>x.note),...Object.values(p.features).map(x=>x.note)]){assert.equal(clean(s),s);assert(en[s],s);assert.doesNotMatch(en[s],/[\u4e00-\u9fff]/);}}
});
