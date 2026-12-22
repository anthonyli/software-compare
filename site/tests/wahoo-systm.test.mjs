import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const read = p => JSON.parse(readFileSync(new URL(p, import.meta.url), 'utf8'));
test('Wahoo SYSTM distinguishes paid tiers, trial and selective activity sync', () => {
  const p = read('../../categories/cycling-tools.json').products.find(({ id }) => id === 'wahoo-systm');
  const en = read('../src/i18n/public-content-en.json');
  assert.deepEqual(p.prices.map(({ price }) => price), ['17.99', '179.99']);
  assert.match(en[p.price_summary], /PRO.*cheaper CORE.*not include ongoing/);
  assert.match(en[p.free_tier_limits], /14 days.*payment details/);
  assert.equal(p.features.activity_import.value, 'partial');
  assert.match(en[p.features.activity_import.note], /Zwift.*FIT or TCX files was not verified/);
});
