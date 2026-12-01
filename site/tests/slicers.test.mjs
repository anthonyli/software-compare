import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const raw = path => readFileSync(new URL(path, import.meta.url), 'utf8');
const read = path => JSON.parse(raw(path));
test('3D slicers compare local export, printer compatibility and optional networking separately', () => {
  const cat = read('../../categories/3d-print-slicers.json');
  const products = Object.fromEntries(cat.products.map(x=>[x.id,x]));
  assert.deepEqual(Object.keys(products),['orcaslicer','prusaslicer','ultimaker-cura','bambu-studio']);
  assert.equal(products['ultimaker-cura'].license,'LGPL-3.0');
  assert.match(products['ultimaker-cura'].features.support_control.note,/支撑阻挡块.*不同于.*画笔/);
  assert.match(products['bambu-studio'].price_summary,/网络插件.*非自由库/);
  assert.match(products['bambu-studio'].features.local_export.note,/不装网络插件.*SD 卡/);
  assert.equal(products['bambu-studio'].features.lan_transfer.value,'partial');
  const en = {...read('../src/i18n/content-en.json'),...read('../src/i18n/public-content-en.json')};
  assert.ok(en[cat.notes]);
  for (const p of cat.products) {
    assert.equal(p.features.local_export.value,'yes');
    assert.deepEqual(Object.keys(p.features),cat.features.map(f=>f.key));
    assert.ok(p.sources.length>=3);
    for (const s of [p.summary,p.price_summary,p.prices[0].plan,...Object.values(p.features).map(f=>f.note)]) assert(en[s],s);
  }
  assert.match(raw('../src/config.ts'),/id: "creative"[^\n]+"3d-print-slicers"/);
  assert.equal(read('../../docs/design/category-cover-spec.json').categories['3d-print-slicers'].background,'#E9F2FC');
});
