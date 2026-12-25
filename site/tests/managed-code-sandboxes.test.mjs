import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const read=p=>JSON.parse(fs.readFileSync(new URL('../../'+p,import.meta.url),'utf8'));
const c=read('categories/managed-code-sandboxes.json'),en=read('site/src/i18n/managed-code-sandboxes-en.json');
const [e,d,m,f]=c.products;
test('managed sandbox pricing distinguishes introductory credits, recurring credits and SDK versus service scope',()=>{
 assert.deepEqual(c.products.map(p=>p.id),['e2b','daytona','modal-sandboxes','cloudflare-sandboxes']);
 for(const p of c.products){assert.deepEqual(Object.keys(p.features),c.features.map(f=>f.key));assert(p.sources.length>=5)}
 assert.equal(e.open_source,true);assert.equal(e.features.self_host.value,'yes');assert.equal(e.features.credits.value,'no');assert.match(e.free_tier_limits,/一次性|不新增赠金/);assert.match(e.free_tier_limits,/wheel 声明 MIT/);assert.match(e.free_tier_limits,/每日用量报告/);
 assert.equal(d.open_source,false);assert.equal(d.features.self_host.value,'no');assert.equal(d.features.credits.value,'no');assert.match(d.free_tier_limits,/2026-10-03 归档/);assert.match(d.free_tier_limits,/持久磁盘仍按/);assert.match(d.price_summary,/邮箱验证 \$100、添加卡再 \$100/);
 assert.equal(m.open_source,false);assert.equal(m.features.credits.value,'yes');assert.equal(m.features.windows.value,'partial');assert.match(m.free_tier_limits,/最低请求闲置也计费/);assert.match(m.free_tier_limits,/应用日志、快照和平台持久存储在美国/);
 assert.equal(f.open_source,false);assert.equal(f.features.credits.value,'no');assert.equal(f.features.snapshot.value,'partial');assert.equal(f.pricing_model,'付费');assert.match(f.free_tier_limits,/SDK 1.0/);assert.match(f.free_tier_limits,/不再拥有原 0.x Sandbox 类/);assert.match(f.free_tier_limits,/不是内部不可信进程隔离边界/);
});
test('managed sandbox facts have bilingual notes and remain grouped with local isolation',()=>{
 for(const s of [c.notes,...c.products.flatMap(p=>[p.summary,p.price_summary,p.free_tier_limits,p.latest_release_date_note,...p.prices.map(x=>x.note),...Object.values(p.features).map(x=>x.note)])]){assert.equal(typeof en[s],'string',s);assert(en[s].length>0);assert.doesNotMatch(en[s],/[\u4e00-\u9fff]/,s)}
 const t=p=>fs.readFileSync(new URL('../../'+p,import.meta.url),'utf8');
 assert.match(t('site/src/config.ts'),/"agent-execution-sandboxes", "managed-code-sandboxes", "agent-code-intelligence", "multi-repo-code-search", "mcp-testing-tools"/);
 assert.match(t('site/src/i18n/labels.ts'),/"managed-code-sandboxes": \{ zh: "托管代码沙箱服务", en: "Managed code sandbox services" \}/);
 assert.match(t('site/public/categories/managed-code-sandboxes.svg'),/viewBox="0 0 480 260"/);
});
