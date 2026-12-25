import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const read=p=>JSON.parse(fs.readFileSync(new URL('../../'+p,import.meta.url),'utf8'));
const c=read('categories/cli-structured-data.json'),en=read('site/src/i18n/cli-structured-data-en.json');
const [j,y,d,f]=c.products;
test('structured-data CLI separates format direction, streaming and in-place editing',()=>{
 assert.deepEqual(c.products.map(p=>p.id),['jq','mikefarah-yq','dasel','fx-json']);
 for(const p of c.products){assert.equal(p.open_source,true);assert.equal(p.license,'MIT');assert.equal(p.pricing_model,'完全免费');assert.deepEqual(Object.keys(p.features),c.features.map(f=>f.key));assert(p.sources.length>=4)}
 assert.equal(j.features.stream.value,'yes');assert.equal(j.features.csv.value,'partial');assert.equal(j.features.inplace.value,'no');assert.match(j.free_tier_limits,/--slurp 则将整个输入读为数组/);
 assert.equal(y.features.toml.value,'yes');assert.match(y.free_tier_limits,/顶层数组会报错/);assert.match(y.free_tier_limits,/替换链接而非目标/);assert.equal(y.features.preserve.value,'partial');assert.equal(y.features.stream.value,'unknown');
 assert.equal(d.features.interactive.value,'partial');assert.match(d.free_tier_limits,/--root 输出完整文档/);assert.equal(d.features.stream.value,'unknown');
 for(const key of ['yaml','toml','xml','inplace'])assert.equal(f.features[key].value,'partial');
 assert.equal(f.features.interactive.value,'yes');assert.match(f.free_tier_limits,/--strict/);assert.match(f.free_tier_limits,/只写 JSON/);assert.equal(f.features.stream.value,'unknown');
});
test('all public structured-data comparison notes have nonempty English translations',()=>{
 for(const s of [c.notes,...c.products.flatMap(p=>[p.summary,p.price_summary,p.free_tier_limits,p.latest_release_date_note,...p.prices.map(x=>x.note),...Object.values(p.features).map(x=>x.note)])]){assert.equal(typeof en[s],'string',s);assert(en[s].length>0);assert.doesNotMatch(en[s],/[\u4e00-\u9fff]/,s)}
});
test('structured-data category is configured and illustrated',()=>{
 const t=p=>fs.readFileSync(new URL('../../'+p,import.meta.url),'utf8');
 assert.match(t('site/src/config.ts'),/"cli-file-viewers", "cli-structured-data", "cli-diff-tools", "desktop-virtual-machines"/);
 assert.match(t('site/src/i18n/labels.ts'),/"cli-structured-data": \{ zh: "命令行结构化数据处理", en: "CLI structured data processing" \}/);
 assert.match(t('site/public/categories/cli-structured-data.svg'),/viewBox="0 0 480 260"/);
});
