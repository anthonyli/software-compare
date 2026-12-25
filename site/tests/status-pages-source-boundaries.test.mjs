import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createHash} from 'node:crypto';
const read=p=>JSON.parse(fs.readFileSync(new URL('../../'+p,import.meta.url),'utf8'));
const c=read('categories/uptime-monitoring.json'),en=read('site/src/i18n/uptime-monitoring-en.json'),m=read('site/src/lib/product-logo-sources.json');
const by=id=>c.products.find(p=>p.id===id);
test('status communication, real probes and actual software license boundaries stay distinct',()=>{
 const a=by('atlassian-statuspage'),i=by('instatus'),b=by('cachet'),s=by('cstate'),u=by('upptime');
 assert.equal(a.features.http.value,'no');assert.equal(a.features.status_page.value,'yes');assert.equal(a.features.custom_domain.value,'paid');
 assert.match(a.free_tier_limits,/每组织最多 2 个免费页/);assert.match(a.free_tier_limits,/Statuspage 本身不主动监测网站或服务器/);
 assert.equal(i.prices.find(x=>x.plan==='Pro annual').price,'180');assert.equal(i.prices.find(x=>x.plan==='Business annual').price,'2700');
 assert.match(i.free_tier_limits,/15 项监控、2 分钟检查/);assert.equal(i.features.heartbeat.value,'yes');assert.equal(i.features.ssl_expiry.value,'unknown');
 assert.equal(b.open_source,false);assert.equal(b.features.heartbeat.value,'unknown');assert.match(b.license,/3.x 源码可见/);
 assert.match(b.free_tier_limits,/禁止将软件或修改版作为独立产品再分发/);assert.match(b.free_tier_limits,/Core README 的 MIT 描述与实际许可证冲突/);
 assert.equal(b.latest_release,'v2.4.1');assert(b.sources.includes('https://github.com/cachethq/core/blob/main/LICENSE.md'));
 assert.equal(s.latest_release,'6.0.2');assert.equal(s.features.http.value,'partial');assert.equal(s.features.api.value,'partial');assert.match(s.free_tier_limits,/v7-r1 为预发布/);assert.match(s.free_tier_limits,/MonitorBot.*MPL-2.0/);
 assert.match(u.free_tier_limits,/可能延迟或丢弃/);assert.match(u.free_tier_limits,/短于 15 分钟事故默认删除/);assert.match(u.free_tier_limits,/不等于完整替代 GitHub/);assert.equal(u.features.self_host.value,'partial');
 for(const p of [a,i,b,s,u]){assert.deepEqual(Object.keys(p.features),c.features.map(f=>f.key));assert.equal(c.products.filter(q=>q.id===p.id).length,1);
 for(const x of [p.summary,p.price_summary,p.free_tier_limits,...p.prices.map(q=>q.note),...Object.values(p.features).map(q=>q.note)]){assert.equal(typeof en[x],'string',x);assert.doesNotMatch(en[x],/[\u4e00-\u9fff]/,x)}}
});
test('Statuspage approved exact product symbol, not any parent brand',()=>{
 assert.equal(m['atlassian-statuspage'],'https://dam-cdn.atl.orangelogic.com/AssetLink/lqi8tu7l1410n17363000480rmdeb877.svg');
 const bytes=fs.readFileSync(new URL('../../site/public/product-logos/atlassian-statuspage.webp',import.meta.url));
 assert.equal(createHash('sha256').update(bytes).digest('hex'),'5221da3f8d4ab0dfe11e326d423f398bf239bc15ba043b42eb07f558ba9c0d6e');
 for(const id of ['instatus','cachet','cstate','upptime'])assert.equal(m[id],undefined);
});
