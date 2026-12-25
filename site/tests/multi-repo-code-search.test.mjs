import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const read=p=>JSON.parse(fs.readFileSync(new URL('../../'+p,import.meta.url),'utf8'));
const c=read('categories/multi-repo-code-search.json'),en=read('site/src/i18n/multi-repo-code-search-en.json');
const [s,z,o,h]=c.products;
test('multi-repository search distinguishes source licenses, ACL and stable versus source features',()=>{
 assert.deepEqual(c.products.map(p=>p.id),['sourcegraph','zoekt','opengrok','hound']);
 for(const p of c.products){assert.deepEqual(Object.keys(p.features),c.features.map(f=>f.key));assert(p.sources.length>=3)}
 assert.equal(s.open_source,false);assert.equal(s.github_url,null);assert.equal(s.github_stars,null);assert.equal(s.latest_release,null);assert.match(s.free_tier_limits,/50 GB/);assert.match(s.free_tier_limits,/public-snapshot 已归档/);assert.equal(s.features.self_host.value,'partial');
 assert.equal(z.license,'Apache-2.0');assert.match(z.latest_release,/^v0\.0\.0-/);assert.match(z.free_tier_limits,/非正式 GitHub release/);assert.match(z.free_tier_limits,/显式应用会移除/);assert.equal(z.features.acl.value,'partial');
 assert.equal(o.license,'CDDL-1.0');assert.match(o.free_tier_limits,/身份认证由 Servlet 容器或反向代理处理/);assert.equal(o.features.acl.value,'yes');
 assert.equal(h.latest_release,'0.7.1');assert.equal(h.features.mcp.value,'partial');assert.equal(h.features.acl.value,'no');assert.match(h.free_tier_limits,/未纳入 v0.7.1 的源码能力/);assert.match(h.free_tier_limits,/reindex 有写索引副作用/);
});
test('multi-repository search facts have bilingual notes and developer grouping',()=>{
 for(const v of [c.notes,...c.products.flatMap(p=>[p.summary,p.price_summary,p.free_tier_limits,...(p.latest_release_date_note?[p.latest_release_date_note]:[]),...p.prices.map(x=>x.note),...Object.values(p.features).map(x=>x.note)])]){assert.equal(typeof en[v],'string',v);assert(en[v].length>0);assert.doesNotMatch(en[v],/[\u4e00-\u9fff]/,v)}
 const t=p=>fs.readFileSync(new URL('../../'+p,import.meta.url),'utf8');
 assert.match(t('site/src/config.ts'),/"agent-code-intelligence", "multi-repo-code-search", "mcp-testing-tools"/);
 assert.match(t('site/src/i18n/labels.ts'),/"multi-repo-code-search": \{ zh: "多仓库代码搜索服务", en: "Multi-repository code search services" \}/);
 assert.match(t('site/public/categories/multi-repo-code-search.svg'),/viewBox="0 0 480 260"/);
});
