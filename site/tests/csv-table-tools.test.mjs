import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const read=p=>fs.readFileSync(new URL('../../'+p,import.meta.url),'utf8'),json=p=>JSON.parse(read(p)),cat=json('categories/csv-table-tools.json'),en=json('site/src/i18n/csv-table-tools-en.json'),logo=json('site/src/lib/product-logo-sources.json');
test('CSV table tools distinguish direct edits, read-only views, paid tools and privacy',()=>{
 const [t,m,a,v,o]=cat.products;
 assert.deepEqual(cat.products.map(x=>x.id),['tablecruncher','modern-csv','tad','visidata','openrefine']);
 assert.equal(t.license,'GPL-3.0-or-later');assert.match(t.free_tier_limits,/v1\.8\.1 只修复 Windows/);assert.match(t.free_tier_limits,/1\.8-beta1/);
 assert.equal(m.open_source,false);assert.equal(m.prices[1].price,'49');assert.equal(m.prices[1].period,'year');assert.equal(m.prices[2].price,'69');assert.equal(m.prices[2].period,'once');assert.equal(m.features.deduplicate.value,'paid');
 assert.equal(a.features.cell_edit.value,'no');assert.match(a.free_tier_limits,/不改写源数据/);assert.equal(a.features.pivot.value,'yes');
 assert.match(v.free_tier_limits,/默认关闭 allow_code/);assert.match(v.free_tier_limits,/motd_url/);assert.match(v.free_tier_limits,/WSL 或 MSYS2/);
 assert.match(o.free_tier_limits,/导出整个项目不同/);assert.match(o.free_tier_limits,/macOS 公证/);
 for(const x of cat.products){assert.ok(x.github_stars===null||Number.isInteger(x.github_stars));assert.equal(logo[x.id],x.id==='tablecruncher'?"https://raw.githubusercontent.com/Tablecruncher/tablecruncher/f3976392b819332b94ed35a2cbbaeba36b2172b0/assets/linux/icons/256x256/tablecruncher.png":x.id==='visidata'?"https://raw.githubusercontent.com/saulpw/visidata/42737ee3825e9c52bde286f26c93ec56de4862a3/visidata/desktop/icons/48x48/visidata.png":x.id==='openrefine'?"https://raw.githubusercontent.com/OpenRefine/OpenRefine/c4ba2e0a7b6483409e493168dd062ab326cf84f5/main/webapp/modules/core/images/logo-gem-126.svg":undefined);assert.deepEqual(Object.keys(x.features),cat.features.map(y=>y.key));for(const k of [x.summary,x.price_summary,x.free_tier_limits,x.latest_release_date_note,...x.prices.map(y=>y.note),...Object.values(x.features).map(y=>y.note)].filter(Boolean)){assert.equal(typeof en[k],'string',k);assert.doesNotMatch(en[k],/[\u4e00-\u9fff]/,k)}}
 assert.match(read('site/src/config.ts'),/"spreadsheets", "personal-budget-tools", "business-intelligence", "csv-table-tools"/);assert.match(read('site/src/pages/c/[slug].astro'),/data-csv-table-tools-notes/);
});
