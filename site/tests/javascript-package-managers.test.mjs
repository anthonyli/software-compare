import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createHash} from 'node:crypto';
const read=p=>fs.readFileSync(new URL('../../'+p,import.meta.url),'utf8'),json=p=>JSON.parse(read(p)),cat=json('categories/javascript-package-managers.json'),en=json('site/src/i18n/javascript-package-managers-en.json'),logo=json('site/src/lib/product-logo-sources.json');
test('JavaScript package managers distinguish stable releases, local CLI, install scripts and publishing',()=>{
 const [n,p,y,b,d]=cat.products;
 assert.deepEqual(cat.products.map(x=>x.id),['npm','pnpm','yarn','bun','deno']);
 assert.equal(n.release_source,'catalog');assert.equal(n.latest_release,'12.2.3');assert.equal(n.license,'Artistic-2.0');assert.match(n.free_tier_limits,/默认阻止未批准/);
 assert.equal(p.license,'MIT');assert.match(p.free_tier_limits,/PolyForm Shield 1\.0\.0/);assert.match(p.free_tier_limits,/permissions check/);
 assert.equal(y.latest_release,'4.19.0');assert.equal(y.release_source,'catalog');assert.match(y.free_tier_limits,/Yarn 6 是预览/);assert.match(y.free_tier_limits,/enableTelemetry/);
 assert.equal(b.features.runtime.value,'yes');assert.match(b.free_tier_limits,/批准不自动传递/);
 assert.equal(d.features.runtime.value,'yes');assert.match(d.free_tier_limits,/运行时权限模型与安装脚本是不同边界/);
 for(const q of cat.products){assert.equal(q.open_source,true);assert.deepEqual(Object.keys(q.features),cat.features.map(x=>x.key));for(const k of [q.summary,q.price_summary,q.free_tier_limits,q.latest_release_date_note,...q.prices.map(y=>y.note),...Object.values(q.features).map(y=>y.note)].filter(Boolean)){assert.equal(typeof en[k],'string',k);assert.doesNotMatch(en[k],/[\u4e00-\u9fff]/,k)}}
 assert.equal(logo.npm,undefined); assert.equal(logo.deno,'https://deno.com/logos/deno_assets.zip');
 assert.match(logo.yarn,/yarnpkg\/assets\/blob\/76d30ca2aebed5b73ea8131d972218fb860bd32d\/yarn-kitten\.svg/);
 const image=fs.readFileSync(new URL('../public/product-logos/yarn.webp',import.meta.url));
 assert.equal(createHash('sha256').update(image).digest('hex'),'b5541ffe7f279df21b0cb912dc4c130580861616a84f105eaa1f96266f8465dc');
 const notice=read('site/public/licenses/product-logos/yarn.txt');assert.ok(notice.includes(logo.yarn));assert.match(notice,/https:\/\/creativecommons.org\/licenses\/by\/4.0\//);
 assert.match(read('site/src/pages/terms.astro'),/product-logos\/yarn.txt/);
 assert.match(read('site/src/config.ts'),/"python-package-managers", "javascript-package-managers", "native-build-tools", "cli-frameworks"/);assert.match(read('site/src/pages/c/[slug].astro'),/data-javascript-package-managers-notes/);
});
