import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const j=p=>JSON.parse(fs.readFileSync(new URL('../../'+p,import.meta.url),'utf8'));
const c=j('categories/ai-coding.json'),en=j('site/src/i18n/google-coding-en.json');
const agy=c.products.find(p=>p.id==='google-antigravity'),gem=c.products.find(p=>p.id==='gemini-cli');
test('Antigravity separates weekly free quota, paid overages, region eligibility and SDK-only local models',()=>{
 assert.equal(agy.open_source,false);assert.equal(agy.github_url,null);
 assert.match(agy.free_tier_limits,/每周刷新.*不是不限量 Agent.*五小时与周限制.*启用 AI Credits.*关闭则需等待/);
 assert.match(agy.free_tier_limits,/不含中国大陆/);
 assert.equal(agy.features.local_models.value,'partial');
 assert.match(agy.features.local_models.note,/Python SDK.*CLI \/ IDE 原生本地模型及离线全功能未核实/);
 assert.deepEqual(agy.prices.map(p=>p.price),['0','19.99','99.99']);
});
test('legacy Gemini CLI does not show stale personal quota or advertise discontinued subscriptions',()=>{
 assert.equal(gem.open_source,true);assert.equal(gem.license,'Apache-2.0');
 assert.match(gem.price_summary,/2026-06-18 停止个人免费.*2026-10-09 起旧版企业套餐不再接受新购/);
 assert.match(gem.free_tier_limits,/2027-01-31.*2027-12-31.*2027-03-31.*旧版个人免费请求配额已失效/);
 assert.equal(gem.prices.length,0);
 assert.equal(gem.features.local_models.value,'unknown');
 assert.ok(gem.sources.includes('https://docs.cloud.google.com/gemini/docs/codeassist/sunset'));
});
test('Google coding products have all five feature dimensions and reviewed English translations',()=>{
 const strings=v=>typeof v==='string'?[v]:v&&typeof v==='object'?Object.values(v).flatMap(strings):[];
 for(const p of [agy,gem]){
  assert.deepEqual(Object.keys(p.features).sort(),c.features.map(f=>f.key).sort());
  assert.equal(p.verified_at,'2026-12-24');assert.ok(p.sources.length>=6);
  for(const s of strings(p).filter(s=>/[\u4e00-\u9fff]/.test(s)))assert(en[s],s);
 }
 assert.match(fs.readFileSync(new URL('../src/i18n/index.ts',import.meta.url),'utf8'),/\.\.\.googleCodingEn/);
});
