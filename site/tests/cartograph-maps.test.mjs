import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const read = (p) => JSON.parse(fs.readFileSync(new URL(p, import.meta.url), 'utf8'));
const cat = read('../../categories/outdoor-navigation.json');
const en = read('../src/i18n/outdoor-navigation-en.json');

test('Cartograph distinguishes free offline maps from Pro offline routing and recording', () => {
  const p = cat.products.find(item => item.id === 'cartograph-maps');
  assert(p);
  assert.equal(p.features.offline_maps.value, 'yes');
  assert.match(p.features.offline_maps.note, /不等于免费离线算路/);
  assert.match(p.features.walking_routes.note, /免费 OSRM.*联网.*Pro.*离线/);
  assert.equal(p.features.track_recording.value, 'partial');
  assert.match(p.features.track_recording.note, /属于 Pro/);
  assert.equal(p.features.gpx_export.value, 'yes');
  assert.deepEqual(p.prices.map(({price,period}) => [price,period]), [
    ['29.99','one-time'], ['2.99','month'], ['8.49','year'], ['3.99','one-time'],
  ]);
  const text = [p.summary,p.price_summary,p.free_tier_limits,...Object.values(p.features).map(f=>f.note)];
  for (const line of text) assert(en[line], `Missing Cartograph English: ${line}`);
});
