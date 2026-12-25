import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const read=p=>JSON.parse(fs.readFileSync(new URL('../../'+p,import.meta.url),'utf8'));
const c=read('categories/agent-execution-sandboxes.json'),en=read('site/src/i18n/agent-execution-sandboxes-en.json');const [s,m,g,f,n]=c.products;
test('sandbox tools preserve process, language, OCI and VM differences and cost boundaries',()=>{
 assert.deepEqual(c.products.map(p=>p.id),['anthropic-sandbox-runtime','pydantic-monty','gvisor','firecracker','nsjail']);
 for(const p of c.products){assert.equal(p.open_source,true);assert.equal(p.pricing_model,'完全免费');assert.deepEqual(Object.keys(p.features),c.features.map(f=>f.key));assert(p.sources.length>=3)}
 assert.equal(s.features.process.value,'yes');assert.equal(s.features.vm.value,'no');assert.equal(s.features.resources.value,'unknown');assert.match(s.free_tier_limits,/Node ≥22.12/);assert.match(s.free_tier_limits,/研究预览/);
 assert.equal(m.license,'MIT');assert.equal(m.features.python.value,'yes');assert.equal(m.features.native.value,'no');assert.match(m.free_tier_limits,/宿主函数运行在沙箱外/);assert.match(m.free_tier_limits,/Python 3.14 子集/);
 assert.equal(g.features.oci.value,'yes');assert.equal(g.features.vm.value,'no');assert.match(g.free_tier_limits,/Linux 5.9\+/);assert.match(g.free_tier_limits,/硬件侧信道/);
 assert.equal(f.features.vm.value,'yes');assert.equal(f.features.oci.value,'no');assert.equal(f.features.snapshot.value,'partial');assert.match(f.free_tier_limits,/Nitro 机密\/直接内存模式不同/);assert.match(f.free_tier_limits,/无快照、暂停\/恢复及内存超分/);
 assert.equal(n.features.process.value,'yes');assert.equal(n.features.vm.value,'no');assert.match(n.free_tier_limits,/不是 Google 官方产品/);
});
test('sandbox facts have bilingual notes and exact developer grouping',()=>{
 for(const s of [c.notes,...c.products.flatMap(p=>[p.summary,p.price_summary,p.free_tier_limits,p.latest_release_date_note,...p.prices.map(x=>x.note),...Object.values(p.features).map(x=>x.note)])]){assert.equal(typeof en[s],'string',s);assert(en[s].length>0);assert.doesNotMatch(en[s],/[\u4e00-\u9fff]/,s)}
 const t=p=>fs.readFileSync(new URL('../../'+p,import.meta.url),'utf8');
 assert.match(t('site/src/config.ts'),/"agent-browser-tools", "agent-execution-sandboxes", "managed-code-sandboxes", "agent-code-intelligence", "multi-repo-code-search", "mcp-testing-tools"/);
 assert.match(t('site/src/i18n/labels.ts'),/"agent-execution-sandboxes": \{ zh: "代码执行隔离与 Agent 沙箱", en: "Code execution isolation and agent sandboxes" \}/);
 assert.match(t('site/public/categories/agent-execution-sandboxes.svg'),/viewBox="0 0 480 260"/);
});
