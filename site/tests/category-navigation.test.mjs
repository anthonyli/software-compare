import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const read=p=>fs.readFileSync(new URL('../../'+p,import.meta.url),'utf8');
const nav=JSON.parse(read('site/src/category-navigation.json'));
test('every catalog category belongs to exactly one major navigation topic',()=>{
 const registry=read('site/src/config.ts').split('export const categoryNavigationGroups')[0];
 const registered=[...registry.matchAll(/slugs:\s*\[([^\]]+)\]/g)].flatMap(m=>[...m[1].matchAll(/"([^"]+)"/g)].map(x=>x[1]));
 const all=nav.flatMap(g=>g.sections.flatMap(s=>s.slugs));
 assert.equal(new Set(all).size,all.length);
 assert.deepEqual([...all].sort(),registered.sort());
 for(const g of nav){assert.ok(g.name&&g.nameEn);assert.equal(new Set(g.sections.map(s=>s.id)).size,g.sections.length);for(const s of g.sections){assert.ok(s.slugs.length);assert.ok(s.name&&s.nameEn);}}
 assert.equal(nav[0].id,'media');
 assert.equal(nav.find(g=>g.id==='network').sections[0].slugs[0],'proxy-clients');
 for(const [slug,group] of [['cross-border-transfers','business'],['telegram-desktop-clients','office'],['home-automation-platforms','lifestyle'],['remote-desktop','system'],['agent-browser-tools','ai'],['cloud-sql-databases','data']]){
   assert.equal(nav.find(g=>g.sections.some(s=>s.slugs.includes(slug))).id,group);
 }
});
