import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const file = path => fs.readFileSync(new URL(path, import.meta.url), 'utf8');
test('CotEditor ties Mac requirements and license scope to bilingual catalog data', () => {
  const c = JSON.parse(file('../../categories/code-editors.json'));
  const rows = c.products.filter(p => p.id === 'coteditor');
  assert.equal(rows.length, 1);
  const [p] = rows;
  const en = JSON.parse(file('../src/i18n/code-editors-en.json'));
  assert.deepEqual(p.platforms, ['macOS']);
  assert.match(en[p.free_tier_limits], /macOS 26 or later/);
  assert.match(en[p.price_summary], /source code only; image resources use CC BY-NC-ND 4\.0/);
  assert.equal(p.features.extensions.value, 'partial');
  assert.equal(p.features.multi_cursor.value, 'yes');
  assert.equal(p.features.git_integration.value, 'unknown');
  assert.match(file('../src/i18n/index.ts'), /PUBLIC_CONTENT[^\n]+\.\.\.codeEditorsEn/);
  for (const s of [p.summary, p.price_summary, p.free_tier_limits, p.latest_release_date_note, ...Object.values(p.features).map(f => f.note).filter(Boolean)]) assert.equal(typeof en[s], 'string', s);
});
