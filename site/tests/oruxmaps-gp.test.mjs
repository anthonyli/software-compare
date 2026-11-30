import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const read = p => JSON.parse(readFileSync(new URL(p, import.meta.url), 'utf8'));
test('OruxMaps GP scopes pricing and offline planning to current Android edition', () => {
  const p = read('../../categories/outdoor-navigation.json').products.find(({ id }) => id === 'oruxmaps-gp');
  const en = read('../src/i18n/public-content-en.json');
  assert.deepEqual(p.platforms, ['Android']);
  assert.equal(p.prices[0].price, '4.49');
  assert.match(en[p.free_tier_limits], /build deprecated/);
  assert.match(en[p.features.walking_routes.note], /BRouter needs routing data; an offline basemap is not enough/);
});
