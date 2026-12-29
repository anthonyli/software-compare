import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const read=p=>JSON.parse(fs.readFileSync(new URL('../../'+p,import.meta.url),'utf8'));
const c=read('categories/network-speed-testing.json'),en=read('site/src/i18n/network-speed-testing-en.json'),logos=read('site/src/lib/product-logo-sources.json');
test('speed tests distinguish destination, protocol, throughput and public measurement data',()=>{
 const [ip,l,o,k,f,cf,m]=c.products;
 assert.deepEqual(c.products.map(p=>p.id),['iperf3','librespeed','openspeedtest','ookla-speedtest','fast-com','cloudflare-speed-test','m-lab-ndt']);
 assert.match(ip.free_tier_limits,/Windows 社区构建并非官方支持/);assert(!ip.platforms.includes('Windows'));assert.equal(ip.features.loss.value,'yes');
 assert.match(l.free_tier_limits,/失败率不是 UDP 丢包率/);assert.equal(l.features.loss.value,'partial');assert.match(l.free_tier_limits,/TELEMETRY=false/);
 assert.match(o.free_tier_limits,/hosted.html 需要联网/);assert.equal(o.features.loss.value,'no');
 assert.equal(k.prices[1].price,'0.99');assert.match(k.free_tier_limits,/不将免费消费应用推断为免费商用 API/);
 assert.match(f.free_tier_limits,/不支持第三方服务认证或企业用途/);
 assert.match(cf.free_tier_limits,/匿名化后公开/);assert.match(cf.free_tier_limits,/需自备 TURN/);assert.equal(cf.open_source,false);assert.equal(cf.features.loss.value,'partial');
 assert.match(m.free_tier_limits,/公开测试结果包含 ISP 分配的 IP 地址/);assert.match(m.free_tier_limits,/客户端可选择数据传输上限/);
 assert.match(c.notes,/HTTP 请求失败率不是 UDP 丢包率/);
 for(const p of c.products){
  assert.deepEqual(Object.keys(p.features),c.features.map(x=>x.key));assert.equal(logos[p.id],p.id==='openspeedtest'?"https://commons.wikimedia.org/wiki/File:Open-Speed-Test.png":undefined);assert(p.sources.length>=2);
  for(const s of [p.license,p.summary,p.price_summary,p.free_tier_limits,p.latest_release_date_note,...Object.values(p.features).map(x=>x.note)].filter(x=>/[\u4e00-\u9fff]/.test(x))){assert.equal(typeof en[s],'string',s);assert.doesNotMatch(en[s],/[\u4e00-\u9fff]/,s);}
 }
});
test('network speed catalog group and exact product queries stay bilingual',async()=>{
 assert.match(fs.readFileSync(new URL('../src/config.ts',import.meta.url),'utf8'),/"network-packet-analyzers", "network-speed-testing", "public-dns-resolvers"/);
 assert.match(fs.readFileSync(new URL('../src/pages/c/[slug].astro',import.meta.url),'utf8'),/data-network-speed-notes/);
 const {prepareSearchIndex,searchCatalog}=await import('../src/lib/search.mjs');
 const idx=prepareSearchIndex(c.products.map(p=>({...p,category_name:c.category_name_zh,category_name_en:en[c.category_name_zh],summary_en:en[p.summary]})));
 for(const p of c.products)assert.equal(searchCatalog(idx,p.name)[0].id,p.id);
 for(const q of [c.category_name_zh,en[c.category_name_zh]])assert.deepEqual(searchCatalog(idx,q).map(p=>p.id).sort(),c.products.map(p=>p.id).sort());
});
