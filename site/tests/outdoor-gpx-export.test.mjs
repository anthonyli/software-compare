import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const read = path => JSON.parse(readFileSync(new URL(path, import.meta.url), 'utf8'));

test('outdoor comparisons document GPX export and its limits for each product', () => {
  const c = read('../../categories/outdoor-navigation.json');
  const en = { ...read('../src/i18n/public-content-en.json'), ...read('../src/i18n/outdoor-navigation-en.json') };
  assert.equal(c.features.find(x => x.key === 'gpx_export').label, 'GPX 文件导出');
  const entries = new Map(c.products.map(p => [p.id, p.features.gpx_export]));
  for (const [id, entry] of entries) {
    assert.ok(entry?.note && en[entry.note], `Missing bilingual GPX export evidence for ${id}`);
  }
  assert.equal(entries.get('alltrails').value, 'partial');
  assert.match(en[entries.get('alltrails').note], /own activities.*verified trails requires Plus or Peak/);
  assert.equal(entries.get('komoot').value, 'partial');
  assert.match(en[entries.get('komoot').note], /starting region is unlocked/);
  assert.match(en[entries.get('ride-with-gps').note], /Mobile GPX export still needs a connection/);
  assert.equal(entries.get('comaps').value, 'yes');
});
