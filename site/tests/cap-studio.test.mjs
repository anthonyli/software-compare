import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const read = path => readFileSync(new URL(path, import.meta.url), 'utf8');
const cap = JSON.parse(read('../../data.json')).categories
  .find(c => c.id === 'screen-recorders').products.find(p => p.id === 'cap');
const en = JSON.parse(read('../src/i18n/public-content-en.json'));

test('Cap separates recording inputs and Studio GIF limits from MP4', () => {
  const f = cap.features;
  assert.equal(f.region_recording.value, 'yes');
  assert.equal(f.microphone.value, 'yes');
  assert.equal(f.system_audio.value, 'partial');
  assert.equal(f.export_gif.value, 'yes');
  assert.match(f.export_gif.note, /720p.*1080p.*10–30 fps.*4K\/60 fps.*MP4/);
  assert.match(en[f.system_audio.note], /platform and device/);
  assert.match(en[f.export_gif.note], /local GIF.*10–30 fps.*MP4/);
  assert(cap.sources.includes('https://cap.so/docs/recording/studio-mode'));
});

test('the Cap CSV mirror carries the verified features and source', () => {
  const [header, ...rows] = read('../../screen-recorders.csv').trimEnd().split(/\r?\n/);
  const fields = header.split(',');
  const capRow = rows.find(line => line.startsWith('screen-recorders,电脑录屏软件,Cap,')).split(',');
  for (const [label, key] of [['区域录制','region_recording'], ['系统音频','system_audio'], ['麦克风','microphone'], ['导出GIF','export_gif']]) {
    const i = fields.indexOf(label);
    assert.equal(capRow[i], cap.features[key].value);
    assert.equal(capRow[i+1], cap.features[key].note);
  }
  assert.match(capRow[fields.indexOf('sources')], /cap\.so\/docs\/recording\/studio-mode/);
});
