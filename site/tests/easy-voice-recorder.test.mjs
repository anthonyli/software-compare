import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const read = path => JSON.parse(fs.readFileSync(new URL(path, import.meta.url), 'utf8'));

test('Easy Voice Recorder distinguishes recording, local transcription and optional cloud uploads', () => {
  const c = read('../../categories/audio-recorders.json');
  const en = read('../src/i18n/audio-recorders-en.json');
  const found = c.products.filter(p => p.id === 'easy-voice-recorder-android');
  assert.equal(found.length, 1);
  const [p] = found;
  assert.deepEqual(p.platforms, ['Android', 'Wear OS']);
  assert.deepEqual(p.prices[1], {plan:'Pro',price:'4.99',currency:'USD',period:'once'});
  assert.match(en[p.free_tier_limits], /no recording time limit.*limits transcription per recording.*64-bit device.*Chinese is not.*Optional Google Drive or Dropbox/);
  assert.deepEqual(Object.values(p.features).map(f => f.value), ['yes','unknown','unknown','unknown']);
  for (const key of [p.summary,p.price_summary,p.free_tier_limits,...Object.values(p.features).map(f=>f.note)]) assert(en[key],key);
});
