import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const read=p=>JSON.parse(fs.readFileSync(new URL('../../'+p,import.meta.url),'utf8'));
const c=read('categories/github-actions-workflow-tools.json'),en=read('site/src/i18n/github-actions-workflow-tools-en.json');
const [a,l,z,g]=c.products;
test('GitHub Actions tools distinguish execution, syntax, security, lockfiles and CI gate semantics',()=>{
 assert.deepEqual(c.products.map(p=>p.id),['act-github-actions','actionlint','zizmor','ghalint']);
 for(const p of c.products){assert.equal(p.license,'MIT');assert.deepEqual(Object.keys(p.features),c.features.map(f=>f.key));assert(p.sources.length>=3)}
 assert.equal(a.features.execution.value,'yes');assert.match(a.free_tier_limits,/job.permissions 和 job.timeout-minutes 被忽略/);assert.match(a.free_tier_limits,/不保证运行脚本不会联网/);
 assert.equal(l.features.syntax.value,'yes');assert.match(l.free_tier_limits,/ShellCheck\/Pyflakes 是外部程序/);
 assert.equal(z.features.security.value,'yes');assert.match(z.free_tier_limits,/SARIF 输出即使有发现也退出 0/);assert.match(z.free_tier_limits,/--strict-collection/);
 assert.equal(g.features.pin_policy.value,'yes');assert.match(g.free_tier_limits,/跳过 SHA 策略但返回 1/);
});
test('workflow check tool facts have bilingual notes and developer grouping',()=>{
 for(const x of [c.notes,...c.products.flatMap(p=>[p.summary,p.price_summary,p.free_tier_limits,p.latest_release_date_note,...p.prices.map(x=>x.note),...Object.values(p.features).map(x=>x.note)])]){assert.equal(typeof en[x],'string',x);assert(en[x].length>0);assert.doesNotMatch(en[x],/[\u4e00-\u9fff]/,x)}
 const t=p=>fs.readFileSync(new URL('../../'+p,import.meta.url),'utf8');
 assert.match(t('site/src/config.ts'),/"ci-cd-platforms", "release-management-tools", "github-actions-workflow-tools", "feature-flag-platforms"/);
 assert.match(t('site/src/i18n/labels.ts'),/"github-actions-workflow-tools": \{ zh: "GitHub Actions 开发与检查", en: "GitHub Actions workflow development and checks" \}/);
 assert.match(t('site/public/categories/github-actions-workflow-tools.svg'),/viewBox="0 0 480 260"/);
});
