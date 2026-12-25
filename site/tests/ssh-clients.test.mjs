import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const read=p=>JSON.parse(fs.readFileSync(new URL('../../'+p,import.meta.url),'utf8'));
const c=read('categories/ssh-clients.json'),en=read('site/src/i18n/ssh-clients-en.json');
const [t,e,w,r,o]=c.products;
test('SSH clients preserve local/cloud vault, remote agent permissions, partial source and edition scope',()=>{
 assert.deepEqual(c.products.map(p=>p.id),['termius','electerm','windterm','royal-tsx','openssh']);
 for(const p of c.products){assert.deepEqual(Object.keys(p.features),c.features.map(f=>f.key));assert(p.sources.length>=5);}
 assert.match(t.free_tier_limits,/可退出账号在本机使用/);assert.equal(t.prices[1].price,'120');
 assert.match(e.free_tier_limits,/外部客户端不能假定继承应用内人工确认/);assert.match(e.free_tier_limits,/默认手动批准行动/);
 assert.equal(w.open_source,false);assert.match(w.free_tier_limits,/未发布原生 Apple Silicon ARM64/);assert.equal(w.maintenance_status,'低频维护');
 assert.match(r.free_tier_limits,/两个连接标签或窗口限制包含已断开但尚未关闭的标签/);assert.match(r.free_tier_limits,/五年维护/);
 assert.match(o.free_tier_limits,/不能将上游最新 10.6p2 宣称为每台电脑的内置版本/);assert.equal(o.open_source,true);
});
test('SSH clients bilingual details and dev placement',()=>{
 for(const s of [c.notes,...c.products.flatMap(p=>[p.summary,p.price_summary,p.free_tier_limits,p.latest_release_date_note,...p.prices.map(x=>x.note),...Object.values(p.features).map(x=>x.note)].filter(Boolean))]){assert.equal(typeof en[s],'string',s);assert(en[s].length>0);assert.doesNotMatch(en[s],/[\u4e00-\u9fff]/,s)}
 const config=fs.readFileSync(new URL('../../site/src/config.ts',import.meta.url),'utf8');assert.match(config,/"remote-desktop", "ssh-clients"/);
});
