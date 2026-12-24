import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {build} from 'esbuild';
const read=p=>JSON.parse(fs.readFileSync(new URL('../../'+p,import.meta.url),'utf8'));
const c=read('categories/database-migrations.json'),en=read('site/src/i18n/database-migrations-en.json');
const [f,l,a,d,g]=c.products;
test('database migrations preserve distinct license, pricing and rollback boundaries',()=>{
 assert.deepEqual(c.products.map(p=>p.id),['flyway','liquibase','atlas-db-migrations','dbmate','goose-db-migrations']);
 for(const p of c.products){assert.deepEqual(Object.keys(p.features),c.features.map(f=>f.key));assert(p.sources.length>=3);}
 assert.equal(f.features.rollback.value,'paid');assert.equal(f.features.sql_preview.value,'paid');assert.match(f.license,/Apache-2.0/);
 assert.equal(l.open_source,false);assert.match(l.license,/FSL-1.1-ALv2/);assert.match(l.free_tier_limits,/当前版本非 OSI 开源/);
 assert.match(a.free_tier_limits,/v1.4.0 Apache 源码实际注册 legacy migrate lint\/validate/);assert.equal(a.prices[2].price,'59');assert.equal(a.prices[3].price,'39');
 assert.equal(d.license,'MIT');assert.match(d.free_tier_limits,/会话迁移锁仅 PostgreSQL/);assert.match(d.free_tier_limits,/不记录|不是内容校验和/);
 assert.equal(g.license,'MIT');assert.match(g.free_tier_limits,/down 只标记待执行而不改变结构/);assert.match(g.free_tier_limits,/不执行数据库 SQL/);
});
test('database migration details remain public and bilingual',async()=>{
 const result=await build({entryPoints:[new URL('../src/lib/display.ts',import.meta.url).pathname],bundle:true,platform:'node',format:'esm',write:false});
 const {cleanPublicText,formatPriceDisplay}=await import('data:text/javascript;base64,'+Buffer.from(result.outputFiles[0].text).toString('base64'));
 assert.equal(cleanPublicText(c.notes),c.notes);assert(en[c.notes]);
 for(const p of c.products){for(const s of [p.summary,p.price_summary,p.free_tier_limits,...p.prices.map(x=>x.note),...Object.values(p.features).map(x=>x.note)]){assert.equal(cleanPublicText(s),s);assert(en[s],s);assert.doesNotMatch(en[s],/[\u4e00-\u9fff]/);}if(p.latest_release_date_note)assert(en[p.latest_release_date_note]);const display=formatPriceDisplay(p,'en');assert.equal(display.summary,en[p.price_summary]);for(const row of display.rows)assert.doesNotMatch(row.plan+row.note,/[\u4e00-\u9fff]/);}
});
test('database migration searches preserve separate Goose product',async()=>{
 const {prepareSearchIndex,searchCatalog}=await import('../src/lib/search.mjs');
 const ai=read('categories/ai-coding.json').products.find(p=>p.name==='Goose');
 assert(ai);assert.notEqual(ai.id,g.id);
 const idx=prepareSearchIndex([...c.products.map(p=>({...p,category_name:c.category_name_zh,category_name_en:'Database schema migrations and versioning',summary_en:en[p.summary]})),{...ai,category_name:'AI 编程',category_name_en:'AI coding'}]);
 for(const p of c.products)assert(searchCatalog(idx,p.name).some(x=>x.id===p.id));
 assert(searchCatalog(idx,'Goose').some(x=>x.id===ai.id));
});
