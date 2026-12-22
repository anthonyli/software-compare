import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const read = p => JSON.parse(readFileSync(new URL(p, import.meta.url), 'utf8'));
test('Navicat Premium Lite distinguishes free commercial seats from paid features', () => {
  const p = read('../../categories/database-clients.json').products.find(({ id }) => id === 'navicat-premium-lite');
  const en = read('../src/i18n/public-content-en.json');
  assert.equal(p.open_source, false);
  assert.match(en[p.price_summary], /commercial.*5 free user accounts per organization/);
  assert.match(en[p.free_tier_limits], /not per database connection.*does not include schema sync/);
  assert.match(en[p.features.import_export.note], /CSV.*excludes Excel import and export/);
});
