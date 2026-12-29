import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {test} from 'node:test';
const read=p=>JSON.parse(readFileSync(new URL(p,import.meta.url),'utf8'));
const c=read('../../categories/ai-coding.json').products.find(p=>p.id==='github-copilot');
const r=read('../../categories/ai-code-review.json').products.find(p=>p.id==='github-copilot');
const en=read('../src/i18n/ai-coding-additions-en.json');
test('GitHub Copilot has consistent structured plans across coding and review',()=>{
 assert.equal(c.id,r.id);
 assert.deepEqual(c.prices,r.prices);
 assert.deepEqual(c.platforms,r.platforms);
 assert.equal(c.verified_at,'2026-12-29');
 assert.equal(c.features.local_models.value,'yes');
 assert.equal(c.features.run_tests.value,'yes');
 assert.deepEqual(c.prices.map(p=>[p.price,p.period]),[['免费',null],['免费',null],['10','month'],['39','month'],['100','month'],['19','month'],['39','month'],['0','month'],['10','month']]);
 assert.match(c.prices[7].note,/从首次使用起计量.*不是 GitHub Enterprise Cloud 本身免费/);
 assert.match(c.free_tier_limits,/2000 次补全.*具体数量未公布.*1000 基础 \+ 500 flex.*每月 1 日 00:00 UTC.*不结转/);
 assert.match(c.free_tier_limits,/Fable 5\.1\/5\.2、Opus 5\.6.*默认.*保留提示与输出.*合格组织可申请 ZDR/);
 assert.match(r.free_tier_limits,/GitHub PR 审查不含.*Actions分钟另算/);
 assert.equal(r.features.byok.value,'no');
 assert.match(c.features.local_models.note,/Ollama.*不使用 GitHub 令牌.*不保证全流程离线/);
 assert(r.sources.includes('https://docs.github.com/en/copilot/concepts/billing-and-usage/individuals/billing'));
});
test('Coding plan, limits and feature text are bilingual, without internal research notes',()=>{
 const fields=[c.summary,c.price_summary,c.free_tier_limits,...c.prices.flatMap(p=>[p.plan,p.note]),...Object.values(c.features).map(f=>f.note),c.latest_release_date_note];
 for(const v of fields){assert.equal(typeof en[v],'string',v);assert.doesNotMatch(en[v],/[\u4e00-\u9fff]/);assert.doesNotMatch(v,/本轮|本次未/);}
});
