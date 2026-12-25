import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const read=p=>JSON.parse(fs.readFileSync(new URL('../../'+p,import.meta.url),'utf8'));
const c=read('categories/agent-code-intelligence.json'),en=read('site/src/i18n/agent-code-intelligence-en.json');
const [g,b,s,a]=c.products;
test('code intelligence keeps the two CodeGraph projects and their tool/privacy/license boundaries distinct',()=>{
 assert.deepEqual(c.products.map(p=>p.id),['codegraph','codebase-memory-mcp','serena','codegraph-ai']);
 for(const p of c.products){assert.equal(p.open_source,true);assert.deepEqual(Object.keys(p.features),c.features.map(f=>f.key));assert(p.sources.length>=3)}
 assert.match(g.github_url,/colbymchenry\/codegraph/);assert.equal(g.license,'MIT');assert.equal(g.features.semantic_edit.value,'no');assert.match(g.free_tier_limits,/默认 MCP 只列 codegraph_explore/);assert.match(g.free_tier_limits,/匿名使用统计，可关闭/);
 assert.equal(b.license,'MIT');assert.equal(b.features.local_index.value,'yes');assert.match(b.free_tier_limits,/标准 native 发布内置 CBM Lens/);assert.match(b.free_tier_limits,/实验性 Smart CI/);assert.match(b.free_tier_limits,/manage_adr 可写/);
 assert.match(s.license,/GPL-3.0-or-later/);assert.match(s.free_tier_limits,/SolidLSP 为 MIT/);assert.equal(s.features.semantic_edit.value,'yes');assert.equal(s.features.local_index.value,'no');assert.match(s.free_tier_limits,/不阻止 REPL 代码改文件/);
 assert.match(a.github_url,/codegraph-ai\/CodeGraph/);assert.equal(a.license,'Apache-2.0');assert.match(a.free_tier_limits,/默认社区构建支持 32 种语言/);assert.match(a.free_tier_limits,/默认最大索引 5000 文件/);assert.match(a.free_tier_limits,/属于 Pro/);
 assert.equal(g.features.cross_projects.value,'partial');assert.match(g.free_tier_limits,/每次调用选择一个已索引项目/);assert.match(g.free_tier_limits,/总处理 Token 平均少 56%/);assert.match(g.free_tier_limits,/残留 Token 平均多 82%/);assert.match(b.free_tier_limits,/重建索引会清除该项目跨仓边及状态/);assert.match(b.free_tier_limits,/never_run 与 ran/);assert.match(a.features.cross_projects.note,/属于 Pro/);
});
test('agent code intelligence facts have bilingual notes, cover and correct developer group',()=>{
 for(const v of [c.notes,...c.products.flatMap(p=>[p.summary,p.price_summary,p.free_tier_limits,p.latest_release_date_note,...p.prices.map(x=>x.note),...Object.values(p.features).map(x=>x.note)])]){assert.equal(typeof en[v],'string',v);assert(en[v].length>0);assert.doesNotMatch(en[v],/[\u4e00-\u9fff]/,v)}
 const t=p=>fs.readFileSync(new URL('../../'+p,import.meta.url),'utf8');
 assert.match(t('site/src/config.ts'),/"managed-code-sandboxes", "agent-code-intelligence", "multi-repo-code-search", "mcp-testing-tools"/);
 assert.match(t('site/src/i18n/labels.ts'),/"agent-code-intelligence": \{ zh: "Agent 源码索引与语义导航", en: "Agent code indexing and semantic navigation" \}/);
 assert.match(t('site/public/categories/agent-code-intelligence.svg'),/viewBox="0 0 480 260"/);
});
