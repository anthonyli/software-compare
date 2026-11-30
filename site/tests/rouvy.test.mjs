import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const read = p => JSON.parse(readFileSync(new URL(p, import.meta.url), 'utf8'));
test('ROUVY separates plan sizes, trial restrictions and outdoor activity import', () => {
  const p = read('../../categories/cycling-tools.json').products.find(({ id }) => id === 'rouvy');
  const en = read('../src/i18n/public-content-en.json');
  assert.equal(p.prices.length, 6);
  assert.match(en[p.price_summary], /Single for 1 rider.*Duo for 2 riders.*Group for up to 5 riders/);
  assert.match(en[p.free_tier_limits], /7-day trial requires a card.*excludes non-AR routes and outdoor activity imports/);
  assert.equal(p.features.activity_import.value, 'partial');
});
