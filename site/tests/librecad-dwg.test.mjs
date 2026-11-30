import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const read = (path) => JSON.parse(readFileSync(new URL(path, import.meta.url), 'utf8'));

test('LibreCAD CAD data distinguishes stable import from prerelease DWG writing', () => {
  const { products } = read('../../categories/cad.json');
  const { features, free_tier_limits: limits, sources } = products.find(({ id }) => id === 'librecad');
  const en = read('../src/i18n/public-content-en.json');
  assert.equal(features.dwg.value, 'partial');
  assert.match(features.dwg.note, /稳定版 2\.2\.1\.6 仅有限导入，不支持直接写回 DWG/);
  assert.match(en[features.dwg.note], /2\.2\.2 alpha development build adds direct read and write support/);
  assert.match(en[limits], /cannot save directly to DWG/);
  assert.equal(features.dxf.value, 'yes');
  assert.match(en[features.vector_export.note], /Exports PDF and SVG/);
  assert.ok(sources.includes('https://github.com/LibreCAD/LibreCAD/releases/tag/v2.2.1.6'));
});
