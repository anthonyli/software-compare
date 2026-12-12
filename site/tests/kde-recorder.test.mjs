import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const read = file => JSON.parse(fs.readFileSync(new URL(file, import.meta.url), 'utf8'));
test('KDE Recorder separates Linux release channels and single audio input', () => {
  const p = read('../../categories/audio-recorders.json').products.find(p => p.id === 'kde-recorder');
  const en = read('../src/i18n/audio-recorders-en.json');
  assert(p);
  assert.deepEqual(p.platforms, ['Linux']);
  assert.equal(p.license, 'GPL-3.0-or-later');
  assert.equal(p.prices[0].price, '免费');
  assert.equal(p.latest_release, '26.12.0');
  assert.match(p.free_tier_limits, /上游 26\.12\.0 与 Flathub 26\.08\.3/);
  assert.deepEqual(Object.values(p.features).map(f => f.value), ['yes', 'unknown', 'unknown', 'unknown']);
  assert.match(en[p.features.app_audio.note], /does not mean per-app capture/);
  for (const phrase of [p.summary, p.price_summary, p.free_tier_limits, p.prices[0].plan, ...Object.values(p.features).map(f => f.note)]) assert(en[phrase], phrase);
});
