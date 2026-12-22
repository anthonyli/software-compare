import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const read = p => JSON.parse(readFileSync(new URL(p, import.meta.url), 'utf8'));

test('XnView MP separates company licensing, RAW viewing and XMP catalog metadata', () => {
  const c = read('../../categories/photo-management.json');
  const p = c.products.find(({ id }) => id === 'xnview-mp');
  const en = read('../src/i18n/public-content-en.json');
  assert.deepEqual(p.platforms, ['Windows', 'macOS', 'Linux']);
  assert.match(en[p.price_summary], /Company use requires a paid license/);
  assert.equal(p.prices[0].price, 29);
  assert.equal(p.features.raw.value, 'partial');
  assert.match(en[p.features.raw.note], /not a RAW developer/);
  assert.equal(p.features.catalog.value, 'yes');
  assert.match(en[p.features.catalog.note], /SQLite catalog.*XMP sidecars/);
  assert.equal(p.features.non_destructive.value, 'unknown');
});
