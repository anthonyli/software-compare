import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
const read = p => JSON.parse(readFileSync(new URL(p, import.meta.url), 'utf8'));
const category = read('../../data.json').categories.find(c=>c.id==='screen-recorders');
const en = read('../src/i18n/screen-recorder-additions-en.json');
test('OpenScreen continuation and Screenflick preserve recording and purchase boundaries', () => {
 const o=category.products.find(p=>p.id==='openscreen');
 const s=category.products.find(p=>p.id==='screenflick');
 assert.equal(o.github_url,'https://github.com/getopenscreen/openscreen');
 assert.equal(o.features.free_no_watermark.value,'yes');
 assert.match(o.features.system_audio.note,/PipeWire/);
 assert.equal(s.features.free_no_watermark.value,'no');
 assert.equal(s.prices[0].price,'35');
 assert.match(s.free_tier_limits,/macOS 12/);
 for (const p of [o,s]) {
  assert.deepEqual(Object.keys(p.features),category.feature_keys.map(f=>f.key));
  for (const str of [p.summary,p.price_summary,p.free_tier_limits,...Object.values(p.features).flatMap(f=>f.note?[f.note]:[])]) assert.ok(en[str],str);
 }
});
