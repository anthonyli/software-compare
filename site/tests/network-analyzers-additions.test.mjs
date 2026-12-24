import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {build} from 'esbuild';
const read=p=>JSON.parse(fs.readFileSync(new URL('../../'+p,import.meta.url),'utf8'));
const c=read('categories/network-packet-analyzers.json');
const n=c.products.find(x=>x.id==='networkminer'), a=c.products.find(x=>x.id==='arkime');
const en=read('site/src/i18n/network-packet-analyzers-en.json');
test('network packet additions distinguish host forensics from self-hosted indexed session analysis',()=>{
 assert.equal(n.github_url,null);
 assert.equal(n.license,'免费版 GPL-2.0；Professional 商业授权');
 assert.deepEqual(n.platforms,['Windows','Linux']);
 assert.equal(n.latest_release,'3.2');
 assert.equal(n.features.live_capture.value,'partial');
 assert.equal(n.features.capture_filter.value,'unknown');
 assert.equal(n.features.cli.value,'partial');
 assert.match(n.free_tier_limits,/免费版支持 PCAP 与 ETL.*原生 PCAPng.*Professional/);
 assert.match(n.free_tier_limits,/仅支持接收 PCAP-over-IP.*不等同直接采集网卡/);
 assert.deepEqual(n.prices.map(x=>[x.price,x.period]),[['免费',null],['1300',null],['6500','once'],['1300','year']]);
 assert.match(n.prices[1].note,/三年合计.*到期软件不再启动/);
 assert.match(n.prices[3].note,/不续费仍可使用.*不获新版本/);
 assert.equal(a.latest_release,'v6.9.3');assert.equal(a.license,'Apache-2.0');
 assert.match(a.free_tier_limits,/原生 PCAPng 属于 7.x.*非本版/);
 assert.match(a.free_tier_limits,/完整索引部署需要 OpenSearch 或 Elasticsearch/);
 assert.equal(a.features.capture_filter.value,'yes');
 assert.equal(a.pricing_model,'完全免费');
 for(const p of [n,a]){
  assert.equal(p.verified_at,'2026-12-24');
  assert.deepEqual(Object.keys(p.features),c.features.map(x=>x.key));
 }
});
test('both new rows render explicit bilingual limitations without leaked maintenance copy',async()=>{
 const result=await build({entryPoints:[new URL('../src/lib/display.ts',import.meta.url).pathname],bundle:true,platform:'node',format:'esm',write:false});
 const {cleanPublicText,formatPriceDisplay}=await import('data:text/javascript;base64,'+Buffer.from(result.outputFiles[0].text).toString('base64'));
 for(const p of [n,a]){
  for(const s of [p.summary,p.price_summary,p.free_tier_limits,...p.prices.flatMap(x=>[x.plan,x.note]),...Object.values(p.features).map(x=>x.note)]){
   assert.equal(cleanPublicText(s),s);assert(en[s],s);assert.doesNotMatch(en[s],/[\u4e00-\u9fff]/);
  }
  const d=formatPriceDisplay(p,'en');assert.equal(d.summary,en[p.price_summary]);
  for(const r of d.rows)assert.doesNotMatch(r.plan+r.note,/[\u4e00-\u9fff]/);
 }
});
