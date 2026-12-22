import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const read = p => JSON.parse(readFileSync(new URL(p, import.meta.url), 'utf8'));

test('QCAD Professional keeps perpetual use distinct from a year of access and CE', () => {
  const { products } = read('../../categories/cad.json');
  const en = read('../src/i18n/public-content-en.json');
  const ce = products.find(p => p.id === 'qcad-ce');
  const pro = products.find(p => p.id === 'qcad-professional');
  assert.equal(ce.open_source, true);
  assert.equal(ce.features.dwg.value, 'paid');
  assert.equal(pro.open_source, false);
  assert.deepEqual(pro.prices.map(({ price, currency, period }) => [price, currency, period]), [['48', 'USD', null]]);
  assert.match(en[pro.price_summary], /perpetual single-user license with one year of updates/);
  assert.match(en[pro.free_tier_limits], /15 minutes per session.*re-download access expires after one year/);
  assert.equal(pro.features.dwg.value, 'yes');
  assert.match(en[pro.features.dwg.note], /R9 and R10 are read-only/);
  assert.match(en[pro.features.drafting_2d.note], /connection is local.*sent into the conversation/);
});
