import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const read = p => JSON.parse(fs.readFileSync(new URL(p, import.meta.url), 'utf8'));
test('GNOME Sound Recorder distinguishes upstream release, community packaging and verified audio inputs', () => {
  const p = read('../../categories/audio-recorders.json').products.find(p => p.id === 'gnome-sound-recorder');
  const en = read('../src/i18n/audio-recorders-en.json');
  assert.deepEqual(p.platforms, ['Linux']);
  assert.equal(p.license, 'GPL-2.0-or-later');
  assert.equal(p.prices[0].price, '免费');
  assert.equal(p.latest_release, '42.0');
  assert.match(p.free_tier_limits, /社区打包.*未获 GNOME 验证/);
  assert.deepEqual(Object.values(p.features).map(f => f.value), ['yes', 'unknown', 'unknown', 'unknown']);
  for (const phrase of [p.summary, p.price_summary, p.free_tier_limits, p.prices[0].plan, ...Object.values(p.features).map(f => f.note)]) assert.ok(en[phrase], phrase);
});
