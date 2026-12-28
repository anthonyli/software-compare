import {test} from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import {createHash} from 'node:crypto';
const read=p=>fs.readFileSync(new URL('../../'+p,import.meta.url),'utf8'),json=p=>JSON.parse(read(p)),c=json('categories/native-build-tools.json'),e=json('site/src/i18n/native-build-tools-en.json'),logos=json('site/src/lib/product-logo-sources.json');
test('native build tools distinguish generators, execution, dependency resolution and remote resources',()=>{
 const [cm,me,ni,ba,xm,sc]=c.products;assert.deepEqual(c.products.map(x=>x.id),['cmake','meson','ninja','bazel','xmake','scons']);
 for(const p of [cm,me]){assert.equal(p.features.generate.value,'yes');assert.equal(p.features.execute.value,'no');assert.equal(p.features.dependency_lock.value,'partial');}
 assert.match(cm.free_tier_limits,/不是首次运行的离线开关/);assert.match(me.free_tier_limits,/nodownload 禁止下载/);
 assert.equal(ni.features.execute.value,'yes');assert.equal(ni.features.dependency.value,'no');assert.equal(ni.features.artifact_cache.value,'no');assert.match(ni.free_tier_limits,/不等于停止维护/);
 assert.match(ba.free_tier_limits,/local\/configure 仓库规则不会 vendor/);assert.equal(ba.features.remote.value,'yes');assert.match(xm.free_tier_limits,/显式启用 package.requires_lock/);
 assert.match(sc.free_tier_limits,/CacheDir 不是独立远程执行集群/);assert.equal(sc.features.dependency_lock.value,'no');
 for(const p of c.products){assert.equal(p.open_source,true);assert.equal(p.prices[0].price,'免费');assert.deepEqual(Object.keys(p.features),c.features.map(x=>x.key));for(const k of [p.summary,p.price_summary,p.free_tier_limits,p.latest_release_date_note,...p.prices.map(x=>x.note),...Object.values(p.features).map(x=>x.note)].filter(Boolean)){assert.equal(typeof e[k],'string',k);assert.doesNotMatch(e[k],/[\u4e00-\u9fff]/,k)}}
 assert.equal(logos[cm.id],"https://raw.githubusercontent.com/Kitware/CMake/d03d3633f1e79661c875880f30629a3b62742057/Utilities/Release/CMakeLogo.ico"); for(const p of [me,ni,ba,xm])assert.equal(logos[p.id],undefined,p.id);
 assert.equal(logos.scons,'https://scons.org/images/SCons-Bricks.png');assert.equal(createHash('sha256').update(fs.readFileSync(new URL('../public/product-logos/scons.webp',import.meta.url))).digest('hex'),'06455ab3062568f785fdb54222eccbcda4650e994ff314af9b61f205fefdeb2a');assert.match(read('site/public/licenses/product-logos/scons.txt'),/CC BY-SA 3.0 Unported/);assert.match(read('site/src/pages/terms.astro'),/product-logos\/scons.txt/);assert.match(read('site/src/config.ts'),/"javascript-package-managers", "native-build-tools", "cli-frameworks"/);
});
