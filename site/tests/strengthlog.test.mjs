import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const read = path => JSON.parse(readFileSync(new URL(path, import.meta.url), 'utf8'));
test('StrengthLog separates free logs, paid MCP permissions and store billing', () => {
  const p = read('../../categories/fitness-training.json').products.find(x => x.id === 'strengthlog');
  assert.match(p.price_summary, /不限训练记录.*合计最多 5 个.*38 元／月.*88 元／3 个月.*268 元／年/);
  assert.deepEqual(p.prices.slice(1).map(x=>[x.price,x.currency,x.period]), [[38,'CNY','month'],[88,'CNY','3 months'],[268,'CNY','year']]);
  assert.match(p.features.workout_routines.note, /默认只读.*另行授权.*不能改训练日志.*未实测/);
  assert.match(p.features.cloud_sync.note, /所选 AI 服务/);
  assert.equal(p.features.nutrition_log.value, 'no');
  assert.equal(p.features.self_host.value, 'unknown');
  const en = read('../src/i18n/public-content-en.json');
  for (const s of [p.summary,p.price_summary,p.free_tier_limits,p.prices[0].plan,p.prices[1].note,...Object.values(p.features).map(f=>f.note)]) assert(en[s],s);
});
