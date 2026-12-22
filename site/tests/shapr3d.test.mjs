import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = path => JSON.parse(readFileSync(new URL(path, import.meta.url), 'utf8'));

test('Shapr3D distinguishes free modeling, trial billing and paid CAD exports', () => {
  const { products } = read('../../categories/cad.json');
  const p = products.find(x => x.id === 'shapr3d');
  assert.deepEqual(p.platforms, ['Windows', 'macOS', 'iPadOS', 'iOS']);
  assert.match(p.price_summary, /2 个项目.*每月 20 次.*STL 和 3MF/);
  assert.match(p.free_tier_limits, /14 天.*绑卡.*24 小时.*扣款/);
  assert.match(p.free_tier_limits, /下载到本机.*离线编辑.*云同步/);
  assert.deepEqual(p.prices, [{ plan: 'Free', price: 0, currency: null, period: null }]);
  assert.deepEqual(Object.values(p.features).map(f => f.value), ['paid', 'partial', 'partial', 'paid']);
  assert.match(p.features.vector_export.note, /工程图.*PDF，草图.*SVG/);
  const en = read('../src/i18n/public-content-en.json');
  for (const s of [p.summary,p.price_summary,p.free_tier_limits,...Object.values(p.features).map(f=>f.note)]) assert(en[s], s);
});
