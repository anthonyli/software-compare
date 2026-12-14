import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const read = path => JSON.parse(fs.readFileSync(new URL(path, import.meta.url),'utf8'));
test('cycle.travel does not conflate global offline maps, routing coverage and rides',()=>{
 const c=read('../../categories/outdoor-navigation.json');
 const en=read('../src/i18n/outdoor-navigation-en.json');
 const p=c.products.find(v=>v.id==='cycle-travel');
 assert.equal(p.features.offline_maps.value,'yes');
 assert.match(en[p.features.offline_maps.note],/does not establish offline route calculation/);
 assert.match(en[p.features.cycling_routes.note],/do not include cycling route calculation in mainland China/);
 assert.equal(p.features.track_recording.value,'unknown');
 assert.match(en[p.features.gpx_export.note],/not a record of the actual ride/);
 assert.deepEqual(p.prices.filter(x=>x.plan==='Coffee').map(x=>[x.price,x.period]),[['2.49','month'],['25','year']]);
 for(const s of [p.summary,p.price_summary,p.free_tier_limits,...p.prices.map(x=>x.note),...Object.values(p.features).map(x=>x.note)]) assert(en[s],s);
});
