import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const read = p => JSON.parse(readFileSync(new URL(p, import.meta.url), 'utf8'));
test('Plasticity separates perpetual use, the limited trial and external rendering', () => {
  const p = read('../../categories/animation-3d.json').products.find(({ id }) => id === 'plasticity');
  const en = read('../src/i18n/public-content-en.json');
  assert.deepEqual(p.prices.map(({ price, period }) => [price, period]), [['175', 'one-time'], ['299', 'one-time']]);
  assert.match(en[p.price_summary], /12 months of updates with a perpetual license/);
  assert.match(en[p.free_tier_limits], /30-day trial is noncommercial.*STEP import/);
  assert.equal(p.features.rendering_3d.value, 'no');
  assert.match(en[p.features.rendering_3d.note], /viewport preview.*in Blender for final renders/);
});
