import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
const read = relative => JSON.parse(readFileSync(new URL(relative, import.meta.url), 'utf8'));
const { products, features } = read('../../categories/audio-recorders.json');
const en = { ...read('../src/i18n/content-en.json'), ...read('../src/i18n/public-content-en.json') };

test('Android recorders distinguish offline microphone from eligible system playback and channel versions', () => {
  const fossil = products.find(({ id }) => id === 'fossify-voice-recorder');
  const dim = products.find(({ id }) => id === 'dimowner-audio-recorder');
  for (const p of [fossil, dim]) {
    assert.deepEqual(p.platforms, ['Android']);
    assert.equal(p.open_source, true);
    assert.deepEqual(Object.keys(p.features), features.map(({ key }) => key));
    assert.equal(p.features.microphone.value, 'yes');
    assert.equal(p.features.app_audio.value, 'unknown');
    assert.equal(p.features.broadcast.value, 'no');
    for (const text of [p.summary, p.price_summary, p.free_tier_limits, ...Object.values(p.features).map(f => f.note)]) {
      assert.match(en[text], /^[^\u4e00-\u9fff]+$/u);
    }
  }
  assert.equal(fossil.license, 'GPL-3.0');
  assert.equal(dim.license, 'Apache-2.0');
  assert.match(en[fossil.free_tier_limits], /Android 8.0 or later.*Beta/);
  assert.equal(fossil.features.system_audio.value, 'unknown');
  assert.match(en[dim.free_tier_limits], /v2.5.0.*F-Droid currently recommends 2.5.0/);
  assert.equal(dim.features.system_audio.value, 'partial');
  assert.match(en[dim.features.system_audio.note], /Android 10.*requires user consent.*not capture all apps or protected audio/);
});
