import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const read = p => JSON.parse(readFileSync(new URL(p, import.meta.url), 'utf8'));

test('Affinity Vector distinguishes account access, SVG export and Canva collaboration', () => {
  const c = read('../../categories/vector-graphics.json');
  const p = c.products.find(({ id }) => id === 'affinity-vector');
  const en = read('../src/i18n/public-content-en.json');
  assert.deepEqual(p.platforms, ['Windows', 'macOS', 'iPadOS']);
  assert.equal(p.open_source, false);
  assert.deepEqual(Object.keys(p.features), c.features.map(x => x.key));
  assert.match(en[p.price_summary], /no charge with a Canva account.*eligible plan/);
  assert.equal(p.features.svg.value, 'yes');
  assert.match(en[p.features.svg.note], /rasterized on export/);
  assert.equal(p.features.collaboration.value, 'partial');
  assert.match(en[p.features.collaboration.note], /does not establish live co-editing/);
});
