import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const read = (file) => JSON.parse(fs.readFileSync(new URL(file, import.meta.url), 'utf8'));
test('Harlequin separates built-in adapters, SQL writes and query exports', () => {
  const category = read('../../categories/database-clients.json');
  const products = category.products.filter(p => p.id === 'harlequin');
  assert.equal(products.length, 1);
  const [p] = products;
  const en = read('../src/i18n/database-clients-en.json');
  assert.equal(p.license, 'MIT');
  assert.deepEqual(Object.values(p.features).map(f => f.value), ['yes', 'partial', 'yes', 'partial']);
  assert.match(en[p.free_tier_limits], /includes DuckDB and SQLite.*separately installed adapters/);
  assert.match(en[p.features.data_edit.note], /direct cell editing.*not verified/);
  assert.match(en[p.features.import_export.note], /Exports query results.*migration wizard was not verified/);
  for (const value of [p.summary, p.pricing_model, p.price_summary, ...Object.values(p.features).map(f => f.note)]) assert(en[value], value);
});
