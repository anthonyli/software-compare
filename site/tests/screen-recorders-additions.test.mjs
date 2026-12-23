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

test('documented recorder capabilities keep clip editing, source audio and exported files distinct', () => {
 const row = id => category.products.find(p=>p.id===id);
 const f = row('focusee');
 const s = row('screen-studio');
 const sf = row('screenflick');
 for (const [p, key] of [[f,'system_audio'],[f,'microphone'],[s,'region_recording'],[s,'system_audio'],[s,'microphone'],[sf,'export_gif']]) {
  assert.equal(p.features[key].value,'yes');
  assert.ok(en[p.features[key].note],p.features[key].note);
 }
 assert.match(f.features.system_audio.note,/片段.*提取.*MP4.*未核实/);
 assert.match(en[f.features.system_audio.note],/selected recorded clip.*original audio.*MP4 export are unverified/);
 assert.match(f.features.microphone.note,/片段.*提取/);
 assert.equal(s.features.cloud_share.value,'paid');
 assert.match(s.features.cloud_share.note,/30 分钟.*未打码.*持链接者可下载.*未核实/);
 assert.match(en[s.features.cloud_share.note],/30 minutes.*unblurred footage.*link holders/);
 assert.ok(s.sources.includes('https://screen.studio/legal/privacy-and-cookie-policy'));
 assert.ok(sf.sources.includes('https://www.araelium.com/documentation/screenflick/v3/exporting#gif'));
});
