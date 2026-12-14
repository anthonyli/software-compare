import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const read = path => JSON.parse(fs.readFileSync(new URL(path, import.meta.url),'utf8'));
test('GymRun separates watch setup, local workout logs and optional cloud backup',()=>{
 const cat=read('../../categories/fitness-training.json');
 const en=read('../src/i18n/fitness-training-en.json');
 const p=cat.products.find(x=>x.id==='gymrun');
 assert.equal(p.features.cloud_sync.value,'partial');
 assert.match(en[p.features.workout_routines.note],/standalone mode syncs before and after.*does not eliminate phone setup/);
 assert.match(en[p.free_tier_limits],/Free access to CSV export was not verified/);
 assert.match(en[p.features.cloud_sync.note],/Backup is not continuous two-way/);
 for(const s of [p.summary,p.price_summary,p.free_tier_limits,...Object.values(p.features).map(x=>x.note)]) assert(en[s],s);
});
