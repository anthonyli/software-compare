import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const read=p=>JSON.parse(fs.readFileSync(new URL('../../'+p,import.meta.url),'utf8'));
const c=read('categories/email-clients.json'),en=read('site/src/i18n/email-clients-en.json');
const [t,a,m,s,o]=c.products;
test('email clients preserve licensing, protocol, offline and agent limits',()=>{
 assert.deepEqual(c.products.map(p=>p.id),['thunderbird','apple-mail','mimestream','spark-mail','microsoft-outlook']);
 for(const p of c.products){assert.deepEqual(Object.keys(p.features),c.features.map(f=>f.key));assert(p.sources.length>=5);}
 assert.match(t.free_tier_limits,/162.0 新增 Graph 委托共享邮箱/);assert.match(t.free_tier_limits,/ZIP 导出上限 2 GB/);
 assert.match(a.free_tier_limits,/不使 iCloud Mail 端到端加密/);assert.equal(a.pricing_model,'系统内置');
 assert.match(m.free_tier_limits,/仅 Gmail\/Workspace/);assert.match(m.free_tier_limits,/真正未来定时发送未核实/);assert.equal(m.pricing_model,'付费 / 免费试用');
 assert.match(s.free_tier_limits,/Triage\/Send 仅 Pro/);assert.match(s.free_tier_limits,/Wi-Fi 缓存过去 1 月/);assert.equal(s.features.local_archive_export.value,'partial');
 assert.match(o.free_tier_limits,/非微软账号云同步会把邮件、日历、联系人副本同步至微软数据中心/);assert.match(o.free_tier_limits,/默认 30 天/);
});
test('email clients bilingual details and office placement',()=>{
 for(const s of [c.notes,...c.products.flatMap(p=>[p.summary,p.price_summary,p.free_tier_limits,p.latest_release_date_note,...p.prices.map(x=>x.note),...Object.values(p.features).map(x=>x.note)].filter(Boolean))]){assert.equal(typeof en[s],'string',s);assert(en[s].length>0);assert.doesNotMatch(en[s],/[\u4e00-\u9fff]/,s)}
 const config=fs.readFileSync(new URL('../../site/src/config.ts',import.meta.url),'utf8');assert.match(config,/"crm-tools", "email-clients"/);
});
