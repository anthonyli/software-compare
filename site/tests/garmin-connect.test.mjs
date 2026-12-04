import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const read = p => JSON.parse(fs.readFileSync(new URL(p, import.meta.url), 'utf8'));
const cat = read('../../categories/cycling-tools.json');
const en = read('../src/i18n/public-content-en.json');
const [p] = cat.products.filter(({ id }) => id === 'garmin-connect');

test('Garmin Connect separates activity upload, power curves and workout execution', () => {
  assert.equal(cat.products.filter(({ id }) => id === 'garmin-connect').length, 1);
  assert.deepEqual(cat.features.map(({key}) => p.features[key].value), ['yes','yes','yes','partial','yes']);
  assert.match(p.features.activity_import.note, /FIT 最大 50 MB.*GPX 或 TCX 最大 25 MB.*含时间信息/);
  assert.match(p.features.power_analysis.note, /有效功率数据.*Connect\+/);
  assert.match(p.features.indoor_trainer.note, /Edge.*独立 Tacx Training.*不要把 Garmin Connect 本身/);
  assert.match(p.features.cloud_sync.note, /默认私密/);
});

test('Garmin Connect distinguishes core features and subscription, with localized caveats', () => {
  assert.deepEqual(p.prices.slice(1).map(({price, period}) => [price, period]), [['6.99', 'month'], ['69.99', 'year']]);
  assert.match(p.free_tier_limits, /Garmin 账号.*兼容设备.*是否需预填付款方式未确认/);
  for (const k of [p.summary,p.price_summary,p.free_tier_limits,...Object.values(p.features).map(f=>f.note)]) {
    assert.equal(typeof en[k], 'string', k);
    assert.doesNotMatch(en[k], /[\u4e00-\u9fff]/);
  }
});
