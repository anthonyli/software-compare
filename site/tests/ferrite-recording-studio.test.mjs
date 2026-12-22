import assert from 'node:assert/strict';
import fs from 'node:fs';
import { test } from 'node:test';

const read = path => JSON.parse(fs.readFileSync(new URL('../../' + path, import.meta.url), 'utf8'));
const category = read('categories/audio-editors.json');
const id = 'ferrite-recording-studio';
const rows = category.products.filter(product => product.id === id);

test('Ferrite keeps the regional Pro unlock, free limits and supported devices separate', () => {
  assert.equal(rows.length, 1);
  const [product] = rows;
  assert.deepEqual(product.platforms, ['iOS', 'iPadOS']);
  assert.equal(product.open_source, false);
  assert.equal(product.pricing_model, '免费增值');
  assert.deepEqual(product.prices.map(({price, currency, period}) => [price, currency, period]),
    [['免费', null, null], [198, 'CNY', 'one-time'], [29.99, 'USD', 'one-time']]);
  assert.match(product.free_tier_limits, /时长上限.*iOS\/iPadOS 26\.6.*开发者自报/);
  assert.match(product.price_summary, /中国大陆 App Store ¥198.*US\$29\.99.*优惠升级另计/);
  assert.ok(product.sources.some(url => url.includes('apps.apple.com/cn/')));
  assert.ok(product.sources.some(url => url.includes('apps.apple.com/us/')));
});

test('Ferrite documents mobile production without inventing desktop or spectral tools', () => {
  const [product] = rows;
  const f = product.features;
  assert.deepEqual(Object.keys(f), category.features.map(feature => feature.key));
  assert.equal(f.plugins.value, 'paid');
  assert.equal(f.noise_reduce.value, 'paid');
  for (const key of ['spectral', 'batch', 'midi']) assert.equal(f[key].value, 'unknown');
  assert.match(f.multitrack.note, /Pro 最多 32 轨.*24 小时/);
  assert.match(f.record.note, /兼容音频接口最多录 8 个通道/);
  assert.match(f.podcast.note, /不是语音转写/);
  assert.match(f.export_formats.note, /每轨一个音频文件，不是可编辑工程/);
  const en = { ...read('site/src/i18n/content-en.json'), ...read('site/src/i18n/public-content-en.json') };
  const strings = v => typeof v === 'string' ? [v] : v && typeof v === 'object' ? Object.values(v).flatMap(strings) : [];
  for (const text of strings(product).filter(s => /[\u4e00-\u9fff]/.test(s))) assert.ok(en[text], text);
});
