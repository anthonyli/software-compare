import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const read = p => JSON.parse(fs.readFileSync(new URL(p, import.meta.url)));
const category = read('../../categories/cycling-tools.json');
const en = read('../src/i18n/cycling-tools-en.json');

test('Intervals.icu separates free planning, full Strava import and MCP access', () => {
  const p = category.products.find(product => product.id === 'intervals-icu');
  assert.deepEqual(p.platforms, ['Web', 'iOS', 'Android']);
  assert.match(p.free_tier_limits, /训练日历.*训练编排/);
  assert.match(p.price_summary, /无需绑卡.*\$4\/月.*完整 Strava 历史导入和官方 MCP/);
  assert.equal(p.prices.find(price => price.plan === 'Supporter').price, '$4');
  assert.match(p.features.cloud_sync.note, /提供给所连接的 AI 助手.*Strava.*仅显示日期/);
  assert.equal(p.features.indoor_trainer.value, 'unknown');
  for (const text of [p.price_summary, p.free_tier_limits, p.features.activity_import.note, p.features.cloud_sync.note, p.prices[1].note]) assert(en[text]);
});
