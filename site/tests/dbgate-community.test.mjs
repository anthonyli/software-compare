import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (p) => JSON.parse(readFileSync(new URL(p, import.meta.url), 'utf8'));

test('DbGate Community separates table editing, self-hosted web and paid facilities', () => {
  const { products } = read('../../categories/database-clients.json');
  const en = read('../src/i18n/public-content-en.json');
  const p = products.find(({ id }) => id === 'dbgate-community');
  assert.equal(p.open_source, true);
  assert.equal(p.license, 'GPL-3.0');
  assert.deepEqual(p.platforms, ['Windows', 'macOS', 'Linux', 'Web']);
  assert.match(en[p.summary], /self-hosted web app/);
  assert.match(en[p.free_tier_limits], /five stored connections or files.*not a cap on local connections/);
  assert.match(en[p.features.data_edit.note], /edit table data.*query results directly is a paid feature/);
  assert.match(en[p.features.multi_engine.note], /MongoDB and Redis.*Premium engines are not counted/);
});
