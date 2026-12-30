import {test} from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import {createHash} from 'node:crypto';
const read=p=>fs.readFileSync(new URL('../../'+p,import.meta.url),'utf8'),json=p=>JSON.parse(read(p)),all=json('categories/team-project-management.json'),c={...all,products:all.products.filter(p=>p.features.self_host.value==='yes')},e=json('site/src/i18n/team-project-management-en.json'),logos=json('site/src/lib/product-logo-sources.json');
test('self-hostable project management distinguishes community seats, cloud pricing, and paid features',()=>{
 const [o,p,t,r,l,k]=c.products;assert.deepEqual(c.products.map(x=>x.id),['openproject','plane','taiga','redmine','leantime','kanboard']);
 assert.match(o.free_tier_limits,/至少 5 人，最低 €357/);assert.match(o.free_tier_limits,/最少 25 人，最低 €1,785/);
 assert.equal(o.prices.find(x=>x.plan==='Cloud Basic 年付 / 人 (EUR)').price,'71.40');assert.equal(o.prices.find(x=>x.plan==='Cloud Basic 年付 / 人 (EUR)').currency,'EUR');assert.equal(o.prices.find(x=>x.plan==='Cloud Basic 月付 / 人 (EUR)').price,'6.95');
 assert.match(p.free_tier_limits,/Community 不限席位/);assert.match(p.free_tier_limits,/各 12 人\/空间/);assert.equal(p.features.time.value,'paid');assert.equal(p.prices.find(x=>x.plan==='Cloud Pro 年付 / 人').period,'year');
 assert.match(t.license,/MPL-2.0.*AGPL-3.0/);assert.equal(t.release_source,'catalog');assert.equal(t.features.time.value,'no');assert.equal(t.features.gantt.value,'unknown');
 assert.equal(r.license,'GPL-2.0-or-later');assert.equal(r.release_source,'catalog');assert.equal(r.features.board.value,'partial');assert.equal(l.prices.find(x=>x.plan==='Cloud 年付 / 人').price,'96');assert.match(l.free_tier_limits,/不等同工时报表 CSV/);
 assert.equal(k.maintenance_status,'维护模式（社区修复）');assert.match(k.free_tier_limits,/Web 插件安装默认关闭/);assert.equal(k.features.gantt.value,'partial');
 for(const x of c.products){assert.equal(x.open_source,true);assert.equal(x.prices[0].price,'免费');assert.deepEqual(Object.keys(x.features),c.features.map(f=>f.key));
  for(const s of [x.summary,x.price_summary,x.free_tier_limits,x.latest_release_date_note,...x.prices.map(p=>p.note),...Object.values(x.features).map(f=>f.note)].filter(Boolean)){assert.equal(typeof e[s],'string',s);assert.doesNotMatch(e[s],/[\u4e00-\u9fff]/,s);} }
 for(const id of ['plane','taiga','leantime'])assert.equal(logos[id],undefined);
 for(const [id,sha] of [['openproject','284392596823c507c4a276bb78a9c9b03f68566c3271226e0fc0ee4a06d5a75f'],['redmine','61e6a57bd971224e2fd764317d3a95df55c977e3d8f458dab26e2970b8dbca17']]){assert.ok(logos[id]);assert.equal(createHash('sha256').update(fs.readFileSync(new URL('../public/product-logos/'+id+'.webp',import.meta.url))).digest('hex'),sha);assert.match(read('site/src/pages/terms.astro'),new RegExp('product-logos/'+id+'.txt'));}
 assert.match(read('site/public/licenses/product-logos/redmine.txt'),/CC BY-SA 2.5/);assert.match(read('site/src/config.ts'),/"task-management-tools", "team-project-management", "calendar-management-tools"/);
});
