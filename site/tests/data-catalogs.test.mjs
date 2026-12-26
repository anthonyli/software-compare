import {test} from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
const read=p=>JSON.parse(fs.readFileSync(new URL('../../'+p,import.meta.url),'utf8'));const c=read('categories/data-catalogs.json'),e=read('site/src/i18n/data-catalogs-en.json'),logos=read('site/src/lib/product-logo-sources.json');
test('Data catalog editions distinguish lineage, governance, auth and pricing',()=>{
const [hub,om,atlas,m,atlan,aws]=c.products;
assert.deepEqual(c.products.map(x=>x.id),['datahub','openmetadata','apache-atlas','marquez','atlan','aws-glue-data-catalog']);
assert.match(hub.free_tier_limits,/未启用 GMS 鉴权时调用以系统用户执行/);assert.match(hub.free_tier_limits,/不把 Cloud 的断言执行及告警算作免费功能/);
assert.match(om.free_tier_limits,/四周无人登录会回收集群/);assert.match(om.free_tier_limits,/500 数据资产/);assert.match(om.free_tier_limits,/不能把商业扩展全部称为 OSI 开源/);assert.match(om.free_tier_limits,/质量测试最多 10 个且每周/);
assert.equal(atlas.latest_release,'2.5.0');assert.match(atlas.free_tier_limits,/Apache Ranger 集成才可/);
assert.equal(m.latest_release,'0.50.0');assert.match(m.free_tier_limits,/HTTP API 默认无鉴权及授权/);assert.match(m.free_tier_limits,/0.51.1 标签/);
assert.equal(atlan.open_source,false);assert.equal(atlan.features.self_host.value,'no');assert.match(atlan.free_tier_limits,/Guest 可免费加入已付费租户/);assert.match(atlan.free_tier_limits,/即使 Guest 调用 AI 也会扣/);
assert.equal(aws.features.self_host.value,'no');assert.equal(aws.github_url,null);assert.match(aws.price_summary,/每月前 100 万对象与 100 万请求免费/);assert.match(aws.free_tier_limits,/资产写请求与业务元数据存储无免费档/);assert.match(aws.free_tier_limits,/GetLineageNode 可见整个账户血缘，不按目录表权限过滤/);
for(const x of c.products){assert.deepEqual(Object.keys(x.features),c.features.map(y=>y.key));for(const k of [x.summary,x.price_summary,x.free_tier_limits,...x.prices.map(y=>y.note),...Object.values(x.features).map(y=>y.note),x.latest_release_date_note].filter(Boolean)){assert.equal(typeof e[k],'string',k);assert.doesNotMatch(e[k],/[\u4e00-\u9fff]/,k)}assert.equal(logos[x.id],undefined,x.id);}
});
test('Data catalog category is cloud infrastructure with bilingual category note',()=>{assert.match(fs.readFileSync(new URL('../src/config.ts',import.meta.url),'utf8'),/id: "cloud",[^\n]*"data-catalogs"/);assert.match(fs.readFileSync(new URL('../src/pages/c/[slug].astro',import.meta.url),'utf8'),/data-catalogs-notes/);assert.equal(typeof e[c.notes],'string')});
