import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const read = p => JSON.parse(readFileSync(new URL(p, import.meta.url), 'utf8'));
test('Compass distinguishes source-available licensing, native MongoDB and edition scope', () => {
  const p = read('../../categories/database-clients.json').products.find(({ id }) => id === 'mongodb-compass');
  const en = read('../src/i18n/public-content-en.json');
  assert.equal(p.open_source, false);
  assert.equal(p.license, 'SSPL-1.0');
  assert.deepEqual(Object.values(p.features).map(f => f.value), ['no', 'yes', 'no', 'yes']);
  assert.match(en[p.free_tier_limits], /Isolated edition retains.*embedded shell.*without AI.*database read role/);
  assert.match(en[p.features.import_export.note], /CSV and JSON.*not a database backup/);
});
