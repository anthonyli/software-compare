import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {build} from 'esbuild';
const read=p=>JSON.parse(fs.readFileSync(new URL('../../'+p,import.meta.url),'utf8'));
const c=read('categories/ci-cd-platforms.json'),[gh,gl,j,w]=c.products;
const en=read('site/src/i18n/ci-cd-platforms-en.json');
test('CI/CD distinguishes hosted execution from self-managed infrastructure and paid governance',()=>{
 assert.deepEqual(c.products.map(p=>p.id),['github-actions','gitlab-ci-cd','jenkins','woodpecker-ci']);
 for(const p of c.products){assert.equal(p.verified_at,'2026-12-24');assert.deepEqual(Object.keys(p.features),c.features.map(x=>x.key));assert(p.sources.length>=7);assert.equal(p.prices[0].price,'免费');}
 assert.equal(gh.open_source,false);assert.equal(gh.github_url,null);assert.equal(gh.features.self_host_control.value,'paid');assert.equal(gh.features.deployment_gate.value,'partial');
 assert.match(gh.free_tier_limits,/Free 个人\/组织 US\$12\/月、Pro 与 Team US\$18\/月、Enterprise Cloud US\$300\/月/);
 assert.match(gh.free_tier_limits,/与云端 sandbox 的计算和内存共享/);assert.match(gh.free_tier_limits,/不是各系统可用固定分钟/);assert.match(gh.free_tier_limits,/未绑卡耗尽额度后停用/);
 assert.deepEqual(gh.prices.slice(3).map(x=>x.price),['0.006','0.010','0.062']);
 assert.equal(gl.license,'MIT');assert.equal(gl.github_url,null);assert.match(gl.free_tier_limits,/EE 的额外源码可见商业功能另有许可/);assert.match(gl.free_tier_limits,/需信用卡或借记卡进行 \$1 授权验证/);assert.match(gl.free_tier_limits,/自有项目执行机不需该验证/);assert.equal(gl.prices[1].price,'348');assert.equal(gl.features.deployment_gate.value,'paid');
 assert.equal(j.license,'MIT');assert.match(j.free_tier_limits,/LTS 2.580.3/);assert.match(j.free_tier_limits,/Java 运行环境为 21 或 25/);assert.equal(j.features.artifact_cache.value,'partial');
 assert.equal(w.license,'Apache-2.0');assert.match(w.free_tier_limits,/Windows\/macOS 的执行节点和 CLI 使用 Local 后端/);assert.equal(w.features.deployment_gate.value,'partial');assert.equal(w.features.artifact_cache.value,'partial');
});
test('CI/CD products have bilingual display and price boundaries',async()=>{
 const result=await build({entryPoints:[new URL('../src/lib/display.ts',import.meta.url).pathname],bundle:true,platform:'node',format:'esm',write:false});
 const {cleanPublicText,formatPriceDisplay}=await import('data:text/javascript;base64,'+Buffer.from(result.outputFiles[0].text).toString('base64'));
 assert.equal(cleanPublicText(c.notes),c.notes);assert(en[c.notes]);
 for(const p of c.products){
  for(const s of [p.summary,p.price_summary,p.free_tier_limits,...p.prices.map(x=>x.note),...Object.values(p.features).map(x=>x.note)]){assert.equal(cleanPublicText(s),s);assert(en[s],s);assert.doesNotMatch(en[s],/[\u4e00-\u9fff]/);}
  if(p.latest_release_date_note){assert(en[p.latest_release_date_note]);assert.doesNotMatch(en[p.latest_release_date_note],/[\u4e00-\u9fff]/);}
  const d=formatPriceDisplay(p,'en');assert.equal(d.summary,en[p.price_summary]);for(const row of d.rows)assert.doesNotMatch(row.plan+row.note,/[\u4e00-\u9fff]/);
 }
});
test('CI/CD exact product names are searchable',async()=>{
 const {prepareSearchIndex,searchCatalog}=await import('../src/lib/search.mjs');
 const idx=prepareSearchIndex(c.products.map(p=>({...p,category_name:c.category_name_zh,category_name_en:'CI/CD pipelines',summary_en:en[p.summary]})));
 for(const p of c.products)assert.equal(searchCatalog(idx,p.name)[0].id,p.id);
});
