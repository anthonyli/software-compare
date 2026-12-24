import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {build} from 'esbuild';
const read=p=>JSON.parse(fs.readFileSync(new URL('../../'+p,import.meta.url),'utf8'));
const p=read('categories/api-clients.json').products.find(p=>p.id==='postman');
const en=read('site/src/i18n/api-terminal-clients-en.json');
test('Postman separates new single-user and team plans, free local runs and metered cloud work',()=>{
 assert.equal(p.verified_at,'2026-12-24');
 assert.deepEqual(p.prices.map(x=>[x.plan,x.price,x.period]),[['Free','免费',null],['Solo','108','year'],['Team','228','year'],['Enterprise','未知',null]]);
 assert.match(p.price_summary,/US\$12、US\$23\/人/);
 assert.match(p.free_tier_limits,/Free 与 Solo 都是单人/);
 assert.match(p.free_tier_limits,/普通 HTTP 集合运行、手动本地性能测试、普通 Mock 和手动 Flows 不限/);
 assert.match(p.free_tier_limits,/监控 1,000 次请求，超限暂停/);
 assert.match(p.free_tier_limits,/一次性 50 PCU，付费团队一次性 200 PCU/);
 assert.match(p.free_tier_limits,/Hosted Mock 和部署模拟分别为 0.0002、0.0005 PCU/);
 assert.match(p.free_tier_limits,/不登录桌面轻客户端/);
 assert.match(p.free_tier_limits,/登录后普通云工作区自动同步/);
 assert.match(p.features.graphql.note,/多协议集合运行需付费/);
 assert.match(en[p.features.graphql.note],/^Individual GraphQL requests are supported; GraphQL\/gRPC/);
 assert.match(p.features.cli.note,/需要付费套餐/);
 assert.equal(p.open_source,false);
});
test('Postman displays bilingual pricing without raw Chinese in English',async()=>{
 const result=await build({entryPoints:[new URL('../src/lib/display.ts',import.meta.url).pathname],bundle:true,platform:'node',format:'esm',write:false});
 const {cleanPublicText,formatPriceDisplay}=await import('data:text/javascript;base64,'+Buffer.from(result.outputFiles[0].text).toString('base64'));
 for(const s of [p.summary,p.price_summary,p.free_tier_limits,...p.prices.map(x=>x.note),...Object.values(p.features).map(x=>x.note)]){
  assert.equal(cleanPublicText(s),s);assert(en[s],s);assert.doesNotMatch(en[s],/[\u4e00-\u9fff]/);
 }
 const d=formatPriceDisplay(p,'en');assert.equal(d.summary,en[p.price_summary]);for(const r of d.rows)assert.doesNotMatch(r.plan+r.note,/[\u4e00-\u9fff]/);
});
