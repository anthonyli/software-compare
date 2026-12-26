import{test}from'node:test';import assert from'node:assert/strict';import fs from'node:fs';
const read=p=>JSON.parse(fs.readFileSync(new URL('../../'+p,import.meta.url),'utf8')),c=read('categories/vector-databases.json'),e=read('site/src/i18n/vector-databases-en.json'),logos=read('site/src/lib/product-logo-sources.json');
test('Deployment form is category-scoped, and embedded extensions have distinct backup and licensing constraints',()=>{
 assert.equal(c.features[0].key,'deployment_form');
 assert.deepEqual(c.products.map(x=>x.features.deployment_form.value),['deployment_service','deployment_service','deployment_service_embedded','deployment_service_embedded','deployment_managed','deployment_extension','deployment_extension','deployment_embedded']);
 const [s,l]=c.products.slice(-2);
 assert.equal(s.id,'sqlite-vec');assert.equal(s.license,'MIT OR Apache-2.0');assert.equal(s.features.hybrid.value,'partial');
 assert.match(s.free_tier_limits,/不能把开发中 ANN 当作稳定功能/);assert.match(s.free_tier_limits,/不要只复制正在写入的 WAL 主文件/);assert.match(s.free_tier_limits,/公开问题 #297.*未独立复现/);assert.match(s.free_tier_limits,/元数据列最多 16/);
 assert.equal(l.id,'lancedb');assert.equal(l.features.hybrid.value,'yes');assert.equal(l.features.scale.value,'paid');assert.equal(l.features.free_cloud.value,'unknown');assert.match(l.free_tier_limits,/不是单 SQLite 文件/);assert.match(l.free_tier_limits,/历史版本不等于独立备份/);assert.match(l.free_tier_limits,/跳转询价/);assert.equal(l.features.mcp.value,'partial');
 for(const x of [s,l]){assert.equal(logos[x.id],undefined);assert.equal(x.github_stars,null)}
 assert.match(c.notes,/DuckDB VSS.*实验.*WAL 恢复风险.*不另作独立产品/);assert.match(e[c.notes],/experimental persistence with WAL-recovery risk/);
 const labels=fs.readFileSync(new URL('../src/i18n/labels.ts',import.meta.url),'utf8');
 for(const x of c.products){assert.match(labels,new RegExp(x.features.deployment_form.value+':'));assert.equal(typeof e[x.features.deployment_form.note],'string');assert.deepEqual(Object.keys(x.features),c.features.map(f=>f.key))}
 const categories=fs.readdirSync(new URL('../../categories/',import.meta.url)).filter(x=>x.endsWith('.json')).map(x=>read('categories/'+x));
 for(const d of categories)for(const p of d.products)for(const [key,v] of Object.entries(p.features??{}))if(String(v?.value).startsWith('deployment_')){assert.equal(d.category_slug,'vector-databases');assert.equal(key,'deployment_form')}
});
