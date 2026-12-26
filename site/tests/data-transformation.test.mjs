import {test} from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
const read=p=>JSON.parse(fs.readFileSync(new URL('../../'+p,import.meta.url),'utf8'));const c=read('categories/data-transformation.json'),e=read('site/src/i18n/data-transformation-en.json'),logos=read('site/src/lib/product-logo-sources.json');
test('Data transformation editions distinguish local runtime, cloud compute and production quotas',()=>{
const [dbt,sqlmesh,dataform,coalesce]=c.products;
assert.deepEqual(c.products.map(x=>x.id),['dbt','sqlmesh','google-dataform','coalesce-transform']);
assert.match(dbt.free_tier_limits,/完整版本含专有组件，并非全部 Apache-2.0/);assert.match(dbt.free_tier_limits,/第三方托管服务分发时，必须保留标准平台登录/);assert.match(dbt.free_tier_limits,/3,000 成功模型\/月的超额处理未核实/);
assert.match(sqlmesh.free_tier_limits,/云端仍处理 SQL 元数据/);assert.match(sqlmesh.free_tier_limits,/不能把它当作完全独立数据副本或权限沙箱/);
assert.match(dataform.free_tier_limits,/托管服务要求项目启用结算/);assert.equal(dataform.features.multi_engine.value,'no');assert.match(dataform.price_summary,/必需 Cloud Logging/);
assert.equal(coalesce.open_source,false);assert.equal(coalesce.features.local.value,'no');assert.equal(coalesce.prices[1].price,'1800');assert.equal(coalesce.prices[1].period,'year');assert.match(coalesce.free_tier_limits,/Redshift 官方 FAQ 标为私有预览/);assert.match(coalesce.free_tier_limits,/免费档仅含 Transform 与 Quality，无 Catalog，2,000 封顶/);
for(const x of c.products){assert.deepEqual(Object.keys(x.features),c.features.map(y=>y.key));for(const k of [x.summary,x.price_summary,x.free_tier_limits,...x.prices.map(y=>y.note),...Object.values(x.features).map(y=>y.note),x.latest_release_date_note].filter(Boolean)){assert.equal(typeof e[k],'string',k);assert.doesNotMatch(e[k],/[\u4e00-\u9fff]/,k)}assert.equal(logos[x.id],undefined,x.id)}
});
test('Data transformation category is cloud infrastructure with bilingual category note',()=>{assert.match(fs.readFileSync(new URL('../src/config.ts',import.meta.url),'utf8'),/id: "cloud",[^\n]*"data-transformation"/);assert.match(fs.readFileSync(new URL('../src/pages/c/[slug].astro',import.meta.url),'utf8'),/data-transformation-notes/);assert.equal(typeof e[c.notes],'string')});
