import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const read=p=>JSON.parse(fs.readFileSync(new URL('../../'+p,import.meta.url),'utf8'));
const c=read('categories/performance-test-tools.json'),en=read('site/src/i18n/performance-test-tools-en.json');
const [k,j,l,a]=c.products;
test('performance tools distinguish actual browsers, open-core licenses, cloud quotas and completion semantics',()=>{
 assert.deepEqual(c.products.map(p=>p.id),['grafana-k6','apache-jmeter','locust','artillery']);
 for(const p of c.products){assert.deepEqual(Object.keys(p.features),c.features.map(f=>f.key));assert(p.sources.length>=3)}
 assert.equal(k.license,'AGPL-3.0');assert.match(k.free_tier_limits,/浏览器 VU 按协议 VU 的 10 倍计费/);assert.match(k.free_tier_limits,/向 Cloud 流式报告仍计 VUh/);
 assert.equal(j.features.browser.value,'no');assert.match(j.free_tier_limits,/Java 8\+ 运行/);assert.equal(j.features.ci.value,'partial');
 assert.equal(l.license,'MIT');assert.equal(l.features.browser.value,'partial');assert.match(l.free_tier_limits,/fork 的多进程/);
 assert.match(a.license,/BSL-1.1/);assert.match(a.free_tier_limits,/商业或生产用途需商业许可/);assert.match(a.free_tier_limits,/默认退出 0 只代表场景完成/);assert.match(a.free_tier_limits,/ARTILLERY_DISABLE_TELEMETRY=true/);
 assert.match(k.features.scenario.note,/dropped_iterations 计未启动迭代/);assert.match(j.features.scenario.note,/每分钟样本数/);assert.match(l.features.scenario.note,/每用户任务运行节奏/);assert.match(a.features.scenario.note,/每秒新虚拟用户/);
});
test('performance testing facts have bilingual notes and developer grouping',()=>{
 for(const x of [c.notes,...c.products.flatMap(p=>[p.summary,p.price_summary,p.free_tier_limits,p.latest_release_date_note,...p.prices.map(x=>x.note),...Object.values(p.features).map(x=>x.note)])]){assert.equal(typeof en[x],'string',x);assert(en[x].length>0);assert.doesNotMatch(en[x],/[\u4e00-\u9fff]/,x)}
 const t=p=>fs.readFileSync(new URL('../../'+p,import.meta.url),'utf8');
 assert.match(t('site/src/config.ts'),/"api-spec-quality", "api-sdk-generators", "performance-test-tools", "web-e2e-testing", "web-accessibility-testing", "javascript-unit-testing", "python-unit-testing", "mobile-development-ides"/);
 assert.match(t('site/src/i18n/labels.ts'),/"performance-test-tools": \{ zh: "API 与 Web 性能测试", en: "API and web performance testing" \}/);
 assert.match(t('site/public/categories/performance-test-tools.svg'),/viewBox="0 0 480 260"/);
});
