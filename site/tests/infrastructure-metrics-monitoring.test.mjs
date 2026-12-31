import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const read=p=>JSON.parse(fs.readFileSync(new URL('../../'+p,import.meta.url),'utf8'));
const c=read('categories/infrastructure-metrics-monitoring.json'),en=read('site/src/i18n/infrastructure-metrics-monitoring-en.json'),logos=read('site/src/lib/product-logo-sources.json');
test('metrics monitoring distinguishes collectors, dashboard frontends, licenses and paid cloud',()=>{
 const [p,g,z,n,ch,l,v,b]=c.products;
 assert.deepEqual(c.products.map(x=>x.id),['prometheus','grafana-oss','zabbix','netdata','checkmk-community','librenms','victoriametrics','beszel']);
 assert.equal(p.features.alerts.value,'partial');assert.match(p.free_tier_limits,/单个服务器本地存储非分布式高可用数据库/);
 assert.equal(g.features.collect.value,'no');assert.equal(g.features.retention.value,'no');assert.match(g.free_tier_limits,/每月 10k 活跃 series、14 天保留/);
 assert.match(z.license,/AGPL-3.0/);assert.match(z.free_tier_limits,/5 天免费试用/);
 assert.match(n.license,/NCUL1 dashboard 非开源/);assert.match(n.free_tier_limits,/最多 5 活跃连接节点/);assert.equal(n.prices[2].period,'year');assert.equal(n.prices[2].price,'84');
 assert.match(ch.free_tier_limits,/不是硬性免费软件主机上限/);assert.match(ch.free_tier_limits,/750 services/);
 assert.equal(l.features.snmp.value,'yes');assert.equal(l.features.containers.value,'unknown');
 const original=read('categories/time-series-databases.json').products.find(p=>p.id===v.id);
 for(const key of ['id','name','official_url','github_url','license','price_summary','prices','free_tier_limits','latest_release','latest_release_date'])assert.deepEqual(v[key],original[key],key);
 assert.match(v.features.alerts.note,/vmalert.*Alertmanager/);
 assert.equal(b.license,'MIT');assert.equal(b.pricing_model,'完全免费');assert.equal(b.latest_release,'v0.22.0');assert.equal(b.latest_release_date,'2026-12-30');
 assert.equal(b.features.snmp.value,'unknown');assert.equal(b.features.containers.value,'partial');assert.equal(b.features.discovery.value,'partial');assert.equal(b.features.query.value,'partial');assert.equal(b.features.distributed.value,'partial');assert.match(b.free_tier_limits,/480 分钟粒度/);assert.match(b.free_tier_limits,/250 条后清理到 200 条/);assert.match(b.free_tier_limits,/没有实测/);
 assert.equal(logos.beszel,'https://github.com/homarr-labs/dashboard-icons/blob/main/svg/beszel.svg');
 for(const p of c.products){
  assert.deepEqual(Object.keys(p.features),c.features.map(x=>x.key));assert(p.sources.length>=2);
  if(!['victoriametrics','beszel'].includes(p.id))assert(!logos[p.id]);
  for(const s of [p.license,p.summary,p.price_summary,p.free_tier_limits,p.latest_release_date_note,...p.prices.map(x=>x.note),...Object.values(p.features).map(x=>x.note)].filter(x=>/[\u4e00-\u9fff]/.test(x))){assert.equal(typeof en[s],'string',s);assert.doesNotMatch(en[s],/[\u4e00-\u9fff]/,s);}
 }
});
test('metrics monitoring grouping and bilingual exact product search',async()=>{
 assert.match(fs.readFileSync(new URL('../src/config.ts',import.meta.url),'utf8'),/"uptime-monitoring", "website-change-monitoring", "log-management", "infrastructure-metrics-monitoring"/);
 assert.match(fs.readFileSync(new URL('../src/pages/c/[slug].astro',import.meta.url),'utf8'),/data-infrastructure-metrics-monitoring-notes/);
 const {prepareSearchIndex,searchCatalog}=await import('../src/lib/search.mjs');
 const idx=prepareSearchIndex(c.products.map(p=>({...p,category_name:c.category_name_zh,category_name_en:en[c.category_name_zh],summary_en:en[p.summary]})));
 for(const p of c.products)assert.equal(searchCatalog(idx,p.name)[0].id,p.id);
 for(const q of [c.category_name_zh,en[c.category_name_zh]])assert.deepEqual(searchCatalog(idx,q).map(p=>p.id).sort(),c.products.map(p=>p.id).sort());
});
