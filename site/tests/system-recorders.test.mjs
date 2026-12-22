import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const read = path => JSON.parse(readFileSync(new URL(path, import.meta.url), 'utf8'));
const { products, features } = read('../../categories/audio-recorders.json');
const tr = { ...read('../src/i18n/content-en.json'), ...read('../src/i18n/public-content-en.json') };

test('built-in microphone recorders distinguish file backup from system audio and live streaming', () => {
  const apple = products.find(({ id }) => id === 'apple-voice-memos');
  const windows = products.find(({ id }) => id === 'windows-sound-recorder');
  for (const product of [apple, windows]) {
    assert.equal(product.open_source, false);
    assert.deepEqual(product.prices, []);
    assert.deepEqual(Object.keys(product.features), features.map(({ key }) => key));
    assert.deepEqual(Object.values(product.features).map(({ value }) => value), ['yes', 'unknown', 'unknown', 'no']);
    for (const key of [
      product.summary, product.price_summary, product.free_tier_limits,
      ...Object.values(product.features).map(({ note }) => note),
    ]) assert.match(tr[key], /^[^\u4e00-\u9fff]+$/u);
  }
  assert.deepEqual(apple.platforms, ['macOS', 'iOS', 'iPadOS', 'watchOS']);
  assert.match(tr[apple.free_tier_limits], /same Apple Account.*do not appear on Apple Watch.*save a copy/);
  assert.deepEqual(windows.platforms, ['Windows']);
  assert.match(tr[windows.free_tier_limits], /three-hour limit per recording file.*deleted on uninstall/);
  assert(windows.sources.some(url => url.endsWith('/sound-recorder-app-for-windows-faq')));
});
