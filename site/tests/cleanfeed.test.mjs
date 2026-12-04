import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const read = path => JSON.parse(fs.readFileSync(new URL(path, import.meta.url), 'utf8'));
const en = {...read('../src/i18n/content-en.json'), ...read('../src/i18n/public-content-en.json')};
const category = read('../../categories/audio-recorders.json');

test('Cleanfeed separates free live host-side recording from paid isolated tracks', () => {
  const entries = category.products.filter(p => p.id === 'cleanfeed');
  assert.equal(entries.length, 1);
  const [p] = entries;
  assert.deepEqual(p.platforms, ['Web']);
  assert.equal(p.open_source, false);
  assert.match(p.summary, /主持端实时.*本地.*不同于/);
  assert.match(p.free_tier_limits, /2 位嘉宾.*不设录音时长上限.*单声道.*独立分轨需 Pro 或 Cinema/);
  assert.match(p.price_summary, /允许商用.*准确年付总额未确认/);
  assert.equal(p.prices.length, 1);
  assert.equal(p.prices[0].price, '免费');
  assert.equal(p.features.microphone.value, 'yes');
  assert.equal(p.features.app_audio.value, 'partial');
  assert.equal(p.features.system_audio.value, 'unknown');
  assert.equal(p.features.broadcast.value, 'paid');
  assert.match(p.features.microphone.note, /iPhone\/iPad.*仅可作嘉宾.*测试版/);
  assert.match(en[p.features.broadcast.note], /not a built-in public streaming platform/);
  for (const phrase of [p.summary, p.price_summary, p.free_tier_limits, p.prices[0].plan, ...Object.values(p.features).map(f => f.note)]) assert.ok(en[phrase], phrase);
});
