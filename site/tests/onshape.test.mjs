import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const read = p => JSON.parse(readFileSync(new URL(p, import.meta.url), 'utf8'));
test('Onshape splits public Free, annual commercial use and PDF from SVG', () => {
  const c = read('../../categories/cad.json');
  const p = c.products.find(({ id }) => id === 'onshape');
  const en = read('../src/i18n/public-content-en.json');
  assert.deepEqual(p.prices.map(({ price, period }) => [price, period]), [[0, null], [1500, 'year'], [2500, 'year']]);
  assert.match(en[p.price_summary], /noncommercial and all documents are public/);
  assert.equal(p.features.dxf.value, 'yes');
  assert.equal(p.features.dwg.value, 'yes');
  assert.equal(p.features.vector_export.value, 'partial');
  assert.match(en[p.features.vector_export.note], /PDF export for drawings, not SVG/);
});
