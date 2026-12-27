import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createHash} from 'node:crypto';
const read=p=>fs.readFileSync(new URL('../../'+p,import.meta.url)),json=p=>JSON.parse(read(p)),cat=json('categories/data-version-control.json'),en=json('site/src/i18n/data-version-control-en.json'),logo=json('site/src/lib/product-logo-sources.json'),sha=p=>createHash('sha256').update(read(p)).digest('hex');
test('large file version control distinguishes metadata, content, limits, recovery and licensing',()=>{
 const [l,d,g,t,f]=cat.products;
 assert.deepEqual(cat.products.map(x=>x.id),['git-lfs','dvc','git-annex','datalad','lakefs']);
 assert.match(l.free_tier_limits,/10 GiB 存储和 10 GiB 下载流量/);assert.match(l.free_tier_limits,/完整新版本/);assert.match(l.free_tier_limits,/GitHub Pages\/模板仓库不支持 LFS/);
 assert.match(d.free_tier_limits,/DVC_NO_ANALYTICS=true/);assert.match(d.free_tier_limits,/DVC_STUDIO_OFFLINE=true/);assert.equal(d.github_url,'https://github.com/treeverse/dvc');
 assert.equal(g.github_url,null);assert.equal(g.license,'AGPL-3.0-or-later');assert.match(g.free_tier_limits,/10.20261221/);
 assert.match(t.free_tier_limits,/PyPI 稳定包 1.8.1/);assert.match(t.free_tier_limits,/不是安全沙箱/);
 assert.equal(f.open_source,false);assert.match(f.license,/BUSL-1.1/);assert.match(f.free_tier_limits,/不能向第三方提供功能/);assert.match(f.price_summary,/15 天试用/);assert.match(f.free_tier_limits,/四年转换 Apache-2.0/);
 for(const x of cat.products){assert.ok(x.github_stars===null||Number.isInteger(x.github_stars));assert.deepEqual(Object.keys(x.features),cat.features.map(y=>y.key));for(const k of [x.summary,x.price_summary,x.free_tier_limits,x.latest_release_date_note,...x.prices.map(y=>y.note),...Object.values(x.features).map(y=>y.note)].filter(Boolean)){assert.equal(typeof en[k],'string',k);assert.doesNotMatch(en[k],/[\u4e00-\u9fff]/,k)}}
 assert.match(read('site/src/config.ts').toString(),/"data-transformation", "data-version-control", "web-analytics"/);assert.match(read('site/src/pages/c/[slug].astro').toString(),/data-data-version-control-notes/);
});
test('git-annex and DataLad exact product marks have independent permissions and attribution',()=>{
 for(const [id,src,wh,license] of [
 ['git-annex','302b9da57961fbce464944580aa7b491ed86f98b15e4e3eafc86a6b116a53f73','6fa582d17d7a42f63bd7215a6f9a26e8e6fea399804c1466c7e2c957100092d7',/Henrik Nyh/],
 ['datalad','f1eb2acbb3a0ab7e4570af268001b413b2551ea231482380ba86e076832e6714','88337e400450dfa93f4bdc204a7230361478a9e40425843cd50825cca450bfb1',/CC BY-SA 4.0/]]){
 assert(logo[id]);assert.equal(sha('site/public/licenses/product-logos/'+id+'-source.svg.txt'),src);assert.equal(sha('site/public/product-logos/'+id+'.webp'),wh);
 assert.match(read('site/public/licenses/product-logos/'+id+'.txt').toString(),license);assert(read('site/src/pages/terms.astro').toString().includes('product-logos/'+id+'.txt'));
 }
 for(const id of ['git-lfs','dvc','lakefs'])assert.equal(logo[id],undefined,id);
});
