import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const read = p => JSON.parse(fs.readFileSync(new URL('../../' + p, import.meta.url), 'utf8'));
const cat = read('categories/video-editors.json');
const p = cat.products.find(row => row.id === 'loopvideo');
const en = {...read('site/src/i18n/content-en.json'), ...read('site/src/i18n/public-content-en.json')};

test('LoopVideo separates local file looping and paid cloud transition generation', () => {
  assert.deepEqual(p.platforms, ['Web']);
  assert.deepEqual(Object.keys(p.features), cat.features.map(f => f.key));
  assert.equal(p.features.timeline.value, 'no');
  assert.equal(p.features.multi_track.value, 'no');
  assert.equal(p.features.effects.value, 'partial');
  assert.equal(p.features.export_4k.value, 'unknown');
  assert.match(p.price_summary, /普通循环免费、免登录、无水印.*免费试用一次.*个人非商用/);
  assert.match(p.free_tier_limits, /5 分钟、300 MB.*1–5 次.*发送提取的首尾帧/);
  assert.match(en[p.free_tier_limits], /AI processing sends extracted boundary frames.*original video and final assembly stay in the browser/);
  assert.deepEqual(p.prices.slice(2).map(x=>[x.price,x.period]), [['90','year'],['276','year'],['708','year']]);
  assert.equal(p.prices[1].price, '2.99');
});

test('LoopVideo has English copy for every published Chinese field', () => {
  const strings = v => typeof v === 'string' ? [v] : v && typeof v === 'object' ? Object.values(v).flatMap(strings) : [];
  for (const s of strings(p).filter(x=>/[\u4e00-\u9fff]/.test(x))) {
    assert.equal(typeof en[s], 'string', s);
    assert.doesNotMatch(en[s], /[\u4e00-\u9fff]/);
  }
});
