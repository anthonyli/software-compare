import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const read=p=>JSON.parse(fs.readFileSync(new URL('../../'+p,import.meta.url),'utf8'));
test('Bear new pricing, grandfathered plan and Web security boundaries',()=>{
 const p=read('categories/note-taking.json').products.find(p=>p.id==='bear'),en=read('site/src/i18n/bear-web-en.json');
 assert.deepEqual(p.platforms,['macOS','iOS','Web']);
 assert.deepEqual(p.prices.map(x=>[x.price,x.period]),[['免费',null],['3.99','month'],['39.99','year']]);
 assert.match(p.price_summary,/2026-11-24 起新 Bear Pro 含 Web/);assert.match(p.price_summary,/7 天试用/);
 assert.match(p.price_summary,/持续续订可保留原价.*不含 Web/);
 assert.match(p.free_tier_limits,/Apple Advanced Data Protection 开启时 Bear Web 无法访问笔记/);
 assert.match(p.free_tier_limits,/Web 暂不能打开原生已加密笔记、导出/);
 assert.match(p.free_tier_limits,/同一 Apple ID 且原生设备已启用 iCloud 同步/);
 assert.equal(p.features.sync.value,'paid');assert.equal(p.features.e2e_encrypt.value,'partial');
 for(const z of [p.summary,p.price_summary,p.free_tier_limits,...p.prices.map(x=>x.note),...['sync','offline','e2e_encrypt','mobile','attachments'].map(k=>p.features[k].note)]){
  assert.equal(typeof en[z],'string',z);assert.doesNotMatch(en[z],/[\u4e00-\u9fff]/);
 }
 assert(p.sources.includes('https://bear.app/faq/bear-web-requirements-and-limitations/'));
});
