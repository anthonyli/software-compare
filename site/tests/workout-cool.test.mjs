import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const read = path => JSON.parse(fs.readFileSync(new URL(path, import.meta.url), 'utf8'));

test('Workout.cool separates guest history, self-hosting and published annual price differences', () => {
  const cat = read('../../categories/fitness-training.json');
  const en = read('../src/i18n/fitness-training-en.json');
  const found = cat.products.filter(p => p.id === 'workout-cool');
  assert.equal(found.length, 1);
  const [p] = found;
  assert.equal(p.license, 'MIT');
  assert.deepEqual(p.prices.map(({price,currency,period})=>[price,currency,period]), [[0,null,null],[7.9,'EUR','month']]);
  assert.deepEqual(Object.values(p.features).map(f=>f.value), ['yes','unknown','unknown','yes','partial']);
  assert.match(en[p.price_summary], /EUR 49\/year.*EUR 49\.90\/year.*checkout amount was not verified/);
  assert.match(en[p.free_tier_limits], /current browser.*six months of visible workout history.*deletion of older data was not verified/i);
  for (const key of [p.summary,p.price_summary,p.free_tier_limits,...Object.values(p.features).map(f=>f.note)]) assert(en[key],key);
});
