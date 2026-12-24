import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {build} from 'esbuild';
const read=p=>JSON.parse(fs.readFileSync(new URL('../../'+p,import.meta.url),'utf8'));
const c=read('categories/local-container-environments.json'),[docker,podman,rancher,orb,colima]=c.products;
const en=read('site/src/i18n/local-container-environments-en.json');
test('container development includes exact license boundaries and runtime distinctions',()=>{
 assert.deepEqual(c.products.map(p=>p.id),['docker-desktop','podman-desktop','rancher-desktop','orbstack','colima']);
 for(const p of c.products){assert.equal(p.verified_at,'2026-12-24');assert.deepEqual(Object.keys(p.features),c.features.map(x=>x.key));assert(p.sources.length>=7);assert.equal(p.prices[0].price,'免费');}
 assert.equal(docker.open_source,false);assert.equal(docker.github_url,null);assert.match(docker.free_tier_limits,/同时少于 250 名员工且年收入低于 US\$10M/);assert.match(docker.free_tier_limits,/政府单位/);
 assert.deepEqual([docker.prices[1].price,docker.prices[1].period],['180','year']);assert.match(docker.free_tier_limits,/两处计量冲突/);assert.match(docker.free_tier_limits,/认证 Personal 200\/6 小时/);
 assert.equal(podman.license,'Apache-2.0');assert.equal(podman.features.local_kubernetes.value,'partial');assert.match(podman.free_tier_limits,/外部 Compose 实现/);assert.match(podman.free_tier_limits,/telemetry.enabled 默认 true/);
 assert.equal(rancher.latest_release,'v1.25.0');assert.match(rancher.free_tier_limits,/2.0 是另一个仓库的 alpha/);assert.match(rancher.free_tier_limits,/切换后旧运行时的工作负载与镜像不在新运行时可用/);
 assert.equal(orb.open_source,false);assert.equal(orb.github_url,null);assert.deepEqual(orb.platforms,['macOS']);assert.deepEqual([orb.prices[1].price,orb.prices[1].period],['96','year']);assert.match(orb.free_tier_limits,/非营利组织或政府使用仍需逐用户许可/);assert.match(orb.free_tier_limits,/到期降为仅个人 Free/);assert.equal(orb.features.runtime_choices.value,'no');
 assert.equal(colima.license,'MIT');assert.equal(colima.features.container_gui.value,'no');assert.match(colima.free_tier_limits,/Compose 插件需另装/);assert.match(colima.free_tier_limits,/仅支持 M3 或更新 Apple Silicon/);
});
test('container data and pricing are fully bilingual',async()=>{
 const result=await build({entryPoints:[new URL('../src/lib/display.ts',import.meta.url).pathname],bundle:true,platform:'node',format:'esm',write:false});
 const {cleanPublicText,formatPriceDisplay}=await import('data:text/javascript;base64,'+Buffer.from(result.outputFiles[0].text).toString('base64'));
 assert.equal(cleanPublicText(c.notes),c.notes);assert(en[c.notes]);
 for(const p of c.products){
  for(const s of [p.summary,p.price_summary,p.free_tier_limits,p.latest_release_date_note,...p.prices.map(x=>x.note),...Object.values(p.features).map(x=>x.note)]){
   assert.equal(cleanPublicText(s),s);assert(en[s],s);assert.doesNotMatch(en[s],/[\u4e00-\u9fff]/);
  }
  const d=formatPriceDisplay(p,'en');assert.equal(d.summary,en[p.price_summary]);for(const r of d.rows)assert.doesNotMatch(r.plan+r.note,/[\u4e00-\u9fff]/);
 }
});
test('container tools exact names search',async()=>{
 const {prepareSearchIndex,searchCatalog}=await import('../src/lib/search.mjs');
 const idx=prepareSearchIndex(c.products.map(p=>({...p,category_name:c.category_name_zh,category_name_en:'Local container development environments',summary_en:en[p.summary]})));
 for(const [q,id] of [['Docker Desktop','docker-desktop'],['Podman Desktop','podman-desktop'],['Rancher Desktop','rancher-desktop'],['OrbStack','orbstack'],['Colima','colima']])assert.equal(searchCatalog(idx,q)[0].id,id);
});
