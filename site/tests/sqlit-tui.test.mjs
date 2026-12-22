import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const read = path => JSON.parse(fs.readFileSync(new URL(path, import.meta.url), 'utf8'));

test('sqlit separates engines, in-grid editing, exports and keyring guarantees', () => {
  const cat = read('../../categories/database-clients.json');
  const en = read('../src/i18n/database-clients-en.json');
  const found = cat.products.filter(p => p.id === 'sqlit-tui');
  assert.equal(found.length, 1);
  const [p] = found;
  assert.equal(p.license, 'MIT');
  assert.deepEqual(Object.values(p.features).map(f => f.value), ['yes','partial','yes','partial']);
  assert.match(en[p.free_tier_limits], /SQLite is built in.*keyring when available.*does not guarantee encrypted storage/);
  assert.match(en[p.features.import_export.note], /CSV or JSON.*not a general CSV import/);
  for (const key of [p.summary,p.price_summary,p.free_tier_limits,...Object.values(p.features).map(f=>f.note)]) assert(en[key],key);
});
