import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {build} from 'esbuild';
const read=p=>JSON.parse(fs.readFileSync(new URL('../../'+p,import.meta.url),'utf8'));
const all=read('categories/artifact-registries.json'),c={...all,products:all.products.filter(p=>p.category_variant!=='oci-registry')},[n,j,v,g,p]=c.products;
const en=read('site/src/i18n/artifact-registries-en.json');
test('package repositories preserve protocol, license, quota and disconnected operation boundaries',()=>{
 assert.deepEqual(c.products.map(p=>p.id),['nexus-repository','jfrog-artifactory','verdaccio','proget','pulp']);
 for(const x of c.products){assert.deepEqual(Object.keys(x.features),c.features.map(f=>f.key));assert(x.sources.length>=7);}
 assert.equal(n.open_source,false);assert.equal(n.source_availability,'partial');assert.equal(n.release_source,'catalog');assert.match(n.free_tier_limits,/40,000 个组件或每日 100,000 次请求/);assert.match(n.free_tier_limits,/30 个报告日上传失败/);assert.equal(n.features.disconnected.value,'partial');
 assert.equal(j.open_source,false);assert.equal(j.features.npm_packages.value,'paid');assert.equal(j.features.oci_packages.value,'yes');assert.equal(j.latest_release,null);
 assert.equal(v.license,'MIT');assert.equal(v.features.maven_packages.value,'no');assert.equal(v.features.vulnerability_policy.value,'partial');
 assert.match(g.free_tier_limits,/不能连接另一 ProGet 实例/);assert.equal(g.features.access_control.value,'paid');
 assert.equal(p.license,'GPL-2.0-or-later');assert.equal(p.features.nuget_packages.value,'unknown');assert.equal(p.features.replication.value,'partial');
});
test('package repositories bilingual notes and prices stay public',async()=>{
 const result=await build({entryPoints:[new URL('../src/lib/display.ts',import.meta.url).pathname],bundle:true,platform:'node',format:'esm',write:false});
 const {cleanPublicText,formatPriceDisplay}=await import('data:text/javascript;base64,'+Buffer.from(result.outputFiles[0].text).toString('base64'));
 assert.equal(cleanPublicText(c.notes),c.notes);assert(en[c.notes]);
 for(const p of c.products){for(const s of [p.summary,p.price_summary,p.free_tier_limits,...p.prices.map(x=>x.note),...Object.values(p.features).map(x=>x.note).filter(Boolean)]){assert.equal(cleanPublicText(s),s);assert(en[s]);assert.doesNotMatch(en[s],/[\u4e00-\u9fff]/);}
 if(p.latest_release_date_note)assert(en[p.latest_release_date_note]);const d=formatPriceDisplay(p,'en');assert.equal(d.summary,en[p.price_summary]);for(const row of d.rows)assert.doesNotMatch(row.plan+row.note,/[\u4e00-\u9fff]/);}
});
test('package repository exact names discoverable separately from OCI',async()=>{
 const {prepareSearchIndex,searchCatalog}=await import('../src/lib/search.mjs');
 const o={...all,products:all.products.filter(p=>p.category_variant==='oci-registry')};
 const idx=prepareSearchIndex([...c.products.map(p=>({...p,category_name:c.category_name_zh,category_name_en:'Package and binary artifact repositories',summary_en:en[p.summary]})),...o.products.map(p=>({...p,category_name:o.category_name_zh}))]);
 for(const p of [...c.products,...o.products])assert.equal(searchCatalog(idx,p.name)[0].id,p.id);
});
