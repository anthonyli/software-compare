import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {build} from 'esbuild';
const read=p=>JSON.parse(fs.readFileSync(new URL('../../'+p,import.meta.url),'utf8'));
const c=read('categories/git-code-hosting.json'),[h,l,g,f,e]=c.products;
const en=read('site/src/i18n/git-code-hosting-en.json');
test('code hosts preserve private repo protection, plan and deployment boundaries',()=>{
 assert.deepEqual(c.products.map(p=>p.id),['github','gitlab','gitea','forgejo','gitee']);
 for(const p of c.products){assert.equal(p.verified_at,'2026-12-24');assert.deepEqual(Object.keys(p.features),c.features.map(x=>x.key));assert(p.sources.length>=7);}
 assert.equal(h.open_source,false);assert.equal(h.features.branch_protection.value,'partial');assert.match(h.free_tier_limits,/Free US\$12\/月，Pro\/Team US\$18\/月/);assert.equal(h.features.self_host.value,'paid');
 assert.equal(l.license,'MIT');assert.equal(l.features.required_approvals.value,'paid');assert.match(l.free_tier_limits,/Free MR 审查可选/);assert.match(l.free_tier_limits,/Push mirror 免费，定期 Pull mirror 需 Premium\/Ultimate/);
 assert.equal(g.latest_release,'v28.5.0');assert.equal(g.license,'MIT');assert.match(g.free_tier_limits,/不超过 50 用户/);
 assert.equal(f.license,'GPL-3.0-or-later');assert.match(f.free_tier_limits,/LTS v15.0.15/);assert.equal(f.github_stars,null);assert.match(f.free_tier_limits,/SSH 镜像不支持 LFS 对象传输/);
 assert.equal(e.features.git_lfs.value,'paid');assert.match(e.free_tier_limits,/条款上限不是保证的免费容量/);assert.match(e.free_tier_limits,/最低团队年付 ¥1495\/¥2495/);
});
test('code hosting bilingual display and prices',async()=>{
 const result=await build({entryPoints:[new URL('../src/lib/display.ts',import.meta.url).pathname],bundle:true,platform:'node',format:'esm',write:false});
 const {cleanPublicText,formatPriceDisplay}=await import('data:text/javascript;base64,'+Buffer.from(result.outputFiles[0].text).toString('base64'));
 assert.equal(cleanPublicText(c.notes),c.notes);assert(en[c.notes]);
 for(const p of c.products){
  for(const s of [p.summary,p.price_summary,p.free_tier_limits,...p.prices.map(x=>x.note),...Object.values(p.features).map(x=>x.note)]){assert.equal(cleanPublicText(s),s);assert(en[s],s);assert.doesNotMatch(en[s],/[\u4e00-\u9fff]/);}
  if(p.latest_release_date_note)assert(en[p.latest_release_date_note]);
  const d=formatPriceDisplay(p,'en');assert.equal(d.summary,en[p.price_summary]);for(const row of d.rows)assert.doesNotMatch(row.plan+row.note,/[\u4e00-\u9fff]/);
 }
});
test('code hosts exact names are searchable separately from CI/CD',async()=>{
 const {prepareSearchIndex,searchCatalog}=await import('../src/lib/search.mjs');
 const ci=read('categories/ci-cd-platforms.json').products.slice(0,2);
 const idx=prepareSearchIndex([...c.products.map(p=>({...p,category_name:c.category_name_zh,category_name_en:'Git code hosting and collaboration',summary_en:en[p.summary]})),...ci.map(p=>({...p,category_name:'CI/CD'}))]);
 for(const p of [...c.products,...ci])assert.equal(searchCatalog(idx,p.name)[0].id,p.id);
});
