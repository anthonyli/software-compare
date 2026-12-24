import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {build} from 'esbuild';
const read=p=>JSON.parse(fs.readFileSync(new URL('../../'+p,import.meta.url),'utf8'));
const c=read('categories/api-clients.json'), en=read('site/src/i18n/api-terminal-clients-en.json');
const [h,i]=['hoppscotch','insomnia'].map(id=>c.products.find(p=>p.id===id));
test('Hoppscotch cloud paywall and CE licensing are distinct',()=>{
 assert.equal(h.license,'MIT');assert(h.open_source);assert(h.platforms.includes('Web'));
 assert.deepEqual(h.prices.map(p=>[p.plan,p.price,p.period]),[['Cloud Free','免费',null],['Cloud Business','72','year'],['Cloud Enterprise','132','year'],['Self-Host CE','免费',null],['Self-Host EE','190','year']]);
 assert.match(h.free_tier_limits,/云端共享工作区需付费组织/);assert.match(h.free_tier_limits,/CE 源码仍含创建团队、邀请和基础角色/);
 assert.match(h.free_tier_limits,/实际 CE 共享范围需按版本确认/);assert.match(h.free_tier_limits,/每 12 小时/);assert.match(h.free_tier_limits,/申请离线许可证/);
 assert.equal(h.features.graphql.value,'yes');assert.match(h.features.graphql.note,/共享协作文档仅确认 REST/);
 assert.match(h.features.cli.note,/远端集合 ID 运行需个人访问令牌/);
});
test('Insomnia pricing, optional mock purchases, and data paths are distinct',()=>{
 assert.equal(i.license,'Apache-2.0');assert(i.open_source);
 assert.deepEqual(i.prices.map(p=>[p.plan,p.price,p.period]),[['Essentials','免费',null],['Pro','120','year'],['Enterprise','45','month']]);
 assert.match(i.free_tier_limits,/最多 3 人使用 Git Sync/);assert.match(i.free_tier_limits,/Mock 每月 1,000 次/);assert.match(i.free_tier_limits,/Mock 每月 10,000 次/);
 assert.match(i.free_tier_limits,/每 25,000 次 Mock US\$10，不代表自动扣费/);
 assert.match(i.free_tier_limits,/不是全库加密/);assert.match(i.free_tier_limits,/普通 confidential 遮罩不加密/);
 assert.match(i.free_tier_limits,/同步\/导出会解密本地库字段/);assert.match(i.free_tier_limits,/私有子环境不会同步或导出/);
});
test('both API clients retain bilingual public explanations and free+paid pricing',async()=>{
 const result=await build({entryPoints:[new URL('../src/lib/display.ts',import.meta.url).pathname],bundle:true,platform:'node',format:'esm',write:false});
 const {cleanPublicText,formatPriceDisplay}=await import('data:text/javascript;base64,'+Buffer.from(result.outputFiles[0].text).toString('base64'));
 for(const p of [h,i]){
  assert.equal(p.verified_at,'2026-12-25');assert.deepEqual(Object.keys(p.features),c.features.map(f=>f.key));
  for(const s of [p.price_summary,p.free_tier_limits,...p.prices.map(x=>x.note),...Object.values(p.features).map(x=>x.note)]){assert.equal(cleanPublicText(s),s);assert(en[s],s);assert.doesNotMatch(en[s],/[\u4e00-\u9fff]/);}
  const zh=formatPriceDisplay(p,'zh'),d=formatPriceDisplay(p,'en');
  assert.equal(zh.tableCell,p.pricing_model);assert.match(d.tableCell,/Free/);assert.equal(d.summary,en[p.price_summary]);for(const r of d.rows)assert.doesNotMatch(r.plan+r.note,/[\u4e00-\u9fff]/);
 }
});
