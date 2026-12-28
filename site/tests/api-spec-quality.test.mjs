import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const read=p=>JSON.parse(fs.readFileSync(new URL('../../'+p,import.meta.url),'utf8'));
const c=read('categories/api-spec-quality.json'),en=read('site/src/i18n/api-spec-quality-en.json');
const [s,r,v,o]=c.products;
test('API spec quality distinguishes syntax, style, version semantics, and local versus hosted checks',()=>{
 assert.deepEqual(c.products.map(p=>p.id),['spectral','redocly-cli','vacuum-api-linter','oasdiff']);
 for(const p of c.products){assert.deepEqual(Object.keys(p.features),c.features.map(f=>f.key));assert(p.sources.length>=3)}
 assert.equal(s.license,'Apache-2.0');assert.match(s.free_tier_limits,/AsyncAPI 2\/3/);assert.match(s.free_tier_limits,/DO_NOT_TRACK=1/);assert.equal(s.features.breaking.value,'unknown');
 assert.equal(r.latest_release,'2.99.0');assert.equal(r.features.breaking.value,'partial');assert.match(r.free_tier_limits,/实验性/);assert.match(r.free_tier_limits,/侧栏标志仍需 CDN/);assert.match(r.free_tier_limits,/REDOCLY_TELEMETRY=off/);
 assert.equal(v.license,'MIT');assert.match(v.free_tier_limits,/doctor v0\.0\.91 为 Apache-2\.0/);assert.match(v.free_tier_limits,/globbed-files 批量模式忽略/);assert.equal(v.features.breaking.value,'yes');
 assert.equal(o.license,'Apache-2.0');assert.equal(o.features.style_rules.value,'partial');assert.match(o.free_tier_limits,/严重级别固定/);assert.equal(o.prices.find(p=>p.plan==='Pro').price,'100');assert.match(o.free_tier_limits,/最多5审查者\/5仓库/);
});
test('API spec quality facts have bilingual notes and developer grouping',()=>{
 for(const x of [c.notes,...c.products.flatMap(p=>[p.summary,p.price_summary,p.free_tier_limits,p.latest_release_date_note,...p.prices.map(x=>x.note),...Object.values(p.features).map(x=>x.note)])]){assert.equal(typeof en[x],'string',x);assert(en[x].length>0);assert.doesNotMatch(en[x],/[\u4e00-\u9fff]/,x)}
 const t=p=>fs.readFileSync(new URL('../../'+p,import.meta.url),'utf8');
 assert.match(t('site/src/config.ts'),/"api-mocking-tools", "api-spec-quality", "api-sdk-generators", "performance-test-tools", "web-e2e-testing", "web-accessibility-testing", "javascript-unit-testing", "python-unit-testing", "mobile-development-ides"/);
 assert.match(t('site/src/i18n/labels.ts'),/"api-spec-quality": \{ zh: "API 规范质量与兼容性检查", en: "API specification quality and compatibility checks" \}/);
 assert.match(t('site/public/categories/api-spec-quality.svg'),/viewBox="0 0 480 260"/);
});
