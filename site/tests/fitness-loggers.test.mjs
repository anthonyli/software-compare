import {test} from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
const cat=JSON.parse(fs.readFileSync(new URL('../../categories/fitness-training.json',import.meta.url)));const en=JSON.parse(fs.readFileSync(new URL('../src/i18n/content-en.json',import.meta.url)));
test('fitness loggers distinguish templates, trials and unverified capabilities',()=>{for(const id of ['strong','fitbod']){const p=cat.products.find(p=>p.id===id);assert(p);assert(p.sources.length>=4);assert.equal(p.features.self_host.value,'unknown');assert.equal(p.features.nutrition_log.value,id==='strong'?'partial':'unknown');for(const s of [p.summary,p.price_summary,p.free_tier_limits,...Object.values(p.features).map(f=>f.note||'')])if(/[\u4e00-\u9fff]/.test(s))assert(en[s]);}assert.equal(cat.products.find(p=>p.id==='strong').features.workout_routines.value,'partial');assert.equal(cat.products.find(p=>p.id==='fitbod').features.workout_routines.value,'paid');assert.equal(cat.products.find(p=>p.id==='wger').collected_at,'2026-11-13');});

test('FitNotes distinguishes the Android app, optional add-on, and backup from sync', () => {
  const product = cat.products.find(({ id }) => id === 'fitnotes');
  assert(product);
  assert.deepEqual(product.platforms, ['Android']);
  assert.equal(product.github_url, null);
  assert.equal(product.license, '未核实开源授权');
  assert.deepEqual(product.prices[1], { plan: 'FitNotes Supporter', price: 6.99, currency: 'USD', period: 'once' });
  assert.deepEqual(Object.fromEntries(Object.entries(product.features).map(([key, feature]) => [key, feature.value])), {
    workout_routines: 'yes', body_tracking: 'yes', nutrition_log: 'partial', self_host: 'na', cloud_sync: 'no',
  });
  assert.match(product.free_tier_limits, /无需注册.*默认保存在设备上.*会覆盖设备现有记录.*CSV.*不能用于恢复/);
  assert.match(product.features.nutrition_log.note, /自定义数值指标.*不是专门的食物日记/);
  assert.match(product.features.cloud_sync.note, /不是持续跨设备同步.*Google One.*Google Drive/);
  assert(product.sources.some((source) => source.endsWith('id=com.github.jamesgay.fitnotes')));
  assert(product.sources.some((source) => new URL(source).searchParams.get('id') === 'com.fitnotesapp.fitnotessupporter' && new URL(source).searchParams.get('gl') === 'US'));
  for (const copy of [product.summary, product.license, product.price_summary, product.free_tier_limits, ...Object.values(product.features).map(({ note }) => note)]) {
    assert(en[copy], `FitNotes English copy is missing for: ${copy}`);
  }
});

test('LiftLog distinguishes offline logging, remote backups, and hosted AI', () => {
  const product = cat.products.find(({ id }) => id === 'liftlog');
  assert(product);
  assert.deepEqual(product.platforms, ['Android', 'iOS']);
  assert.equal(product.license, 'AGPL-3.0');
  assert.equal(product.latest_release, '4.27.0');
  assert.equal(product.latest_release_date, '2026-11-16');
  assert.deepEqual(Object.fromEntries(Object.entries(product.features).map(([key, feature]) => [key, feature.value])), {
    workout_routines: 'yes', body_tracking: 'yes', nutrition_log: 'unknown', self_host: 'yes', cloud_sync: 'no',
  });
  assert.equal(product.prices.length, 1);
  assert.match(product.price_summary, /未一致确认付费周期/);
  assert.match(product.free_tier_limits, /可离线使用，无需账号.*仅适用于好友动态内容.*Anthropic/);
  assert.match(product.features.cloud_sync.note, /默认未启用.*打开时若有更改.*整份训练数据库备份.*不是多设备实时合并/);
  assert.match(product.features.self_host.note, /Docker.*Anthropic API.*费用/);
  assert(product.sources.some((source) => source.endsWith('/releases/tag/4.27.0')));
  assert(product.sources.some((source) => source.endsWith('id=com.limajuice.liftlog')));
  assert(product.sources.some((source) => source.endsWith('/id6467372581')));
  for (const copy of [product.summary, product.price_summary, product.free_tier_limits, ...Object.values(product.features).map(({ note }) => note)]) {
    assert(en[copy], `LiftLog English copy is missing for: ${copy}`);
  }
});

test('Nike Training Club and Caliber keep training, nutrition and region boundaries distinct', () => {
  const extra = JSON.parse(fs.readFileSync(new URL('../src/i18n/public-content-en.json', import.meta.url)));
  const nike = cat.products.find(p => p.id === 'nike-training-club');
  const caliber = cat.products.find(p => p.id === 'caliber');
  for (const p of [nike, caliber]) {
    assert.deepEqual(p.platforms, ['Android', 'iOS']);
    assert.equal(p.features.cloud_sync.value, 'partial');
    assert.equal(p.features.self_host.value, 'unknown');
    assert.equal(p.prices[0].price, '免费');
    for (const s of [p.summary,p.price_summary,p.free_tier_limits,p.prices[0].plan,...Object.values(p.features).map(f=>f.note)]) assert(extra[s], s);
  }
  assert.match(nike.price_summary, /会员免费.*需账号/);
  assert.match(nike.free_tier_limits, /微信小程序.*随地区变化/);
  assert.equal(nike.features.nutrition_log.value, 'unknown');
  assert.match(caliber.price_summary, /不限次数.*Plus.*Premium Coaching/);
  assert.equal(caliber.features.nutrition_log.value, 'partial');
  assert.match(caliber.features.nutrition_log.note, /导入营养数据.*未核实可逐餐手动录入/);
});

test('FitNotes 2 is a distinct Apple app with a saved-date cap and data migration', () => {
  const p = cat.products.find(({ id }) => id === 'fitnotes-2');
  const appleCopy = JSON.parse(fs.readFileSync(new URL('../src/i18n/fitness-training-en.json', import.meta.url)));
  assert.deepEqual(p.platforms, ['iOS', 'iPadOS', 'Apple Watch']);
  assert.deepEqual(p.prices.map(({price, period}) => [price, period]), [[0, null], [39.99, 'once']]);
  assert.match(p.free_tier_limits, /按有训练组记录的日期计数，不是每月 12 次/);
  assert.match(p.free_tier_limits, /CSV 保留的元数据较少.*部分设置和训练数据不能迁移/);
  assert.match(p.features.cloud_sync.note, /iCloud Drive 备份需 Apple 账号.*实时同步.*未核实/);
  assert.notEqual(p.official_url, cat.products.find(({ id }) => id === 'fitnotes').official_url);
  for (const s of [p.summary,p.price_summary,p.free_tier_limits,p.prices[0].plan,p.prices[1].note,...Object.values(p.features).map(f => f.note)]) assert(appleCopy[s], s);
});

test('Hevy free chart ranges are not a retention or export guarantee', () => {
 const p = cat.products.find(({ id }) => id === 'hevy');
 const copy = JSON.parse(fs.readFileSync(new URL('../src/i18n/fitness-training-en.json', import.meta.url)));
 assert.match(p.free_tier_limits, /4 个训练例程、7 个自定义动作.*近 30 天或 3 个月.*降级不会删除.*未核实免费导出的历史范围/);
 assert.match(copy[p.free_tier_limits], /Stats charts.*Downgrading does not delete workouts stored on the server.*export history depth on the free plan is unverified/);
 assert.match(copy[p.features.workout_routines.note], /above the free cap remain accessible/);
 assert.match(copy[p.features.body_tracking.note], /can still be viewed, but not added/);
});
