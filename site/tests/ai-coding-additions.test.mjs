import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const read=p=>JSON.parse(fs.readFileSync(new URL('../../'+p,import.meta.url),'utf8'));
const c=read('categories/ai-coding.json'),en=read('site/src/i18n/ai-coding-additions-en.json');
const codex=c.products.find(p=>p.id==='codex-cli'),kilo=c.products.find(p=>p.id==='kilo-code');
test('Codex CLI distinguishes Apache client, Free/Go eligibility, local providers and shared vs separate API usage',()=>{
 assert.equal(codex.license,'Apache-2.0');assert.equal(codex.open_source,true);
 assert.equal(codex.features.local_models.value,'yes');
 assert.match(codex.features.local_models.note,/Ollama 与 LM Studio/);
 assert.match(codex.summary,/不表示托管模型/);
 assert.match(codex.free_tier_limits,/Free \/ Go.*不含 Codex Cloud.*Go 为月额度.*五小时、每周限制.*共享周额度.*API 费率单独计/);
 assert.equal(codex.prices.find(p=>p.plan==='ChatGPT Plus').price,'20');
});
test('Kilo Code scope, free limit, background costs and data boundary stay separate',()=>{
 assert.equal(kilo.license,'MIT');assert.equal(kilo.github_url,'https://github.com/Kilo-Org/kilocode');
 assert.match(kilo.summary,/后端仅源码可见.*不属于上述 MIT/);
 assert.match(kilo.free_tier_limits,/登录按账号、匿名按 IP；达到限额返回 429.*重置周期未公布/);
 assert.match(kilo.free_tier_limits,/后台小模型可能消耗积分.*不应提交个人或机密信息/);
 assert.equal(kilo.prices.find(p=>p.plan==='Teams').price,'15');
 assert.match(kilo.features.local_models.note,/不保证完整客户端离线/);
});
test('new coding clients have complete bilingual text and all five existing comparison dimensions',()=>{
 const strings=v=>typeof v==='string'?[v]:v&&typeof v==='object'?Object.values(v).flatMap(strings):[];
 for(const p of [codex,kilo]){
  assert.deepEqual(Object.keys(p.features).sort(),c.features.map(f=>f.key).sort());
  assert.equal(p.verified_at,'2026-12-24');
  assert(p.sources.length>=6);
  for(const s of strings(p).filter(s=>/[\u4e00-\u9fff]/.test(s)))assert(en[s],s);
 }
 assert.match(fs.readFileSync(new URL('../src/i18n/index.ts',import.meta.url),'utf8'),/\.\.\.aiCodingAdditionsEn/);
});
test('Codex Intel Mac support sunset is specific to macOS and not a deactivation',()=>{
 assert.deepEqual(codex.platforms,['Windows','macOS','Linux']);
 assert.match(codex.features.cli.note,/2027-01-15 起 Intel Mac 官方支持结束（含 codex exec）.*没有计划被停用.*不保证.*Apple Silicon/);
 assert.match(codex.features.ide_extension.note,/Intel Mac.*IDE 扩展及 ChatGPT 桌面应用也于 2027-01-15 停止官方支持.*不是直接停用/);
 assert.match(en[codex.features.cli.note],/Official support for Intel Macs ends on 2027-01-15.*Existing installations are not scheduled for deactivation/);
 assert.ok(codex.sources.includes('https://help.openai.com/en/articles/20001756-end-of-intel-mac-support-for-chatgpt-and-codex'));
 assert.doesNotMatch(kilo.features.cli.note,/2027-01-15/);
});
