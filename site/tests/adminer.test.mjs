import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const read = p => JSON.parse(readFileSync(new URL(p, import.meta.url), 'utf8'));
test('Adminer distinguishes bundled desktop PHP, SQL engines and optional plugins', () => {
  const p = read('../../categories/database-clients.json').products.find(({id}) => id === 'adminer');
  const en = read('../src/i18n/public-content-en.json');
  assert.equal(p.open_source, true);
  assert.equal(p.license, 'Apache-2.0 OR GPL 2.0');
  assert.match(en[p.free_tier_limits], /own PHP runtime.*desktop distributions bundle PHP/);
  assert.match(en[p.features.multi_engine.note], /SQLite.*Oracle.*MongoDB and Redis require plugins/);
  assert.match(en[p.features.import_export.note], /export SQL or CSV.*through a plugin/);
});
