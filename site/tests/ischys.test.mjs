import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const read = p => JSON.parse(fs.readFileSync(new URL(p, import.meta.url), 'utf8'));
test('Ischys distinguishes free local workouts, backup scope and dependent watch apps', () => {
 const p = read('../../categories/fitness-training.json').products.find(p => p.id === 'ischys');
 const en = read('../src/i18n/fitness-training-en.json');
 assert.equal(p.license, 'MIT');
 assert.equal(p.prices[0].price, 0);
 assert.deepEqual(p.platforms, ['iOS','Android','Apple Watch','Wear OS']);
 assert.match(en[p.free_tier_limits], /does not include routines, body measurements, or settings/);
 assert.match(en[p.free_tier_limits], /Android device backup currently excludes the workout database/);
 assert.match(en[p.features.workout_routines.note], /emulator paired with a real phone/);
 assert.equal(p.features.cloud_sync.value, 'no');
 assert.equal(p.features.self_host.value, 'na');
});
