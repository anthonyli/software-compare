import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const read = path => JSON.parse(fs.readFileSync(new URL(path, import.meta.url), 'utf8'));

test('BRouter-Web separates public online planning from offline routing and records privacy limits', () => {
  const cat = read('../../categories/outdoor-navigation.json');
  const en = read('../src/i18n/outdoor-navigation-en.json');
  const found = cat.products.filter(product => product.id === 'brouter-web');
  assert.equal(found.length, 1);
  const [p] = found;
  assert.equal(p.license, 'MIT');
  assert.deepEqual(Object.values(p.features).map(feature => feature.value), ['no', 'yes', 'yes', 'no', 'yes']);
  assert.match(en[p.free_tier_limits], /route coordinates.*two weeks.*ten days.*Third-party map tile/);
  assert.match(en[p.price_summary], /usage limits were not verified.*ODbL/);
  assert.match(en[p.features.offline_maps.note], /separate Android component/);
  for (const key of [p.summary, p.price_summary, p.free_tier_limits, ...Object.values(p.features).map(f => f.note)]) assert(en[key], key);
});
