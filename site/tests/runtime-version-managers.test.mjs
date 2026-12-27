import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const read=p=>fs.readFileSync(new URL('../../'+p,import.meta.url),'utf8'),json=p=>JSON.parse(read(p)),cat=json('categories/runtime-version-managers.json'),en=json('site/src/i18n/runtime-version-managers-en.json'),logo=json('site/src/lib/product-logo-sources.json');
test('runtime version managers distinguish ecosystem, switching, platform and maintenance',()=>{
 const [a,n,w,f,p,s,r,v]=cat.products;
 assert.deepEqual(cat.products.map(x=>x.id),['asdf','nvm','nvm-for-windows','fnm','pyenv','sdkman','rbenv','volta']);
 assert.match(cat.notes,/mise 已在 CLI 任务运行器分类收录/);
 assert.match(a.free_tier_limits,/Go 重写/);assert.equal(a.features.native_windows.value,'no');
 assert.equal(n.features.auto_switch.value,'partial');assert.equal(n.features.native_windows.value,'no');
 assert.equal(w.license,'MIT');assert.equal(w.latest_release,'2.1.0');assert.equal(w.pricing_model,'免费增值');assert.match(w.free_tier_limits,/shim 模式.*link 模式/);
 assert.equal(f.license,'GPL-3.0-only');assert.equal(f.features.native_windows.value,'yes');
 assert.match(p.free_tier_limits,/不会自动创建虚拟环境/);assert.match(s.free_tier_limits,/v0.8.1/);assert.equal(s.features.native_windows.value,'no');
 assert.equal(r.features.install_versions.value,'partial');assert.equal(v.license,'BSD-2-Clause');assert.equal(v.maintenance_status,'停止维护');
 assert.match(v.free_tier_limits,/推荐迁移 mise/);
 for(const q of cat.products){assert.equal(q.open_source,true);assert.equal(logo[q.id],undefined);assert.deepEqual(Object.keys(q.features),cat.features.map(x=>x.key));for(const k of [q.summary,q.price_summary,q.free_tier_limits,q.latest_release_date_note,...q.prices.map(y=>y.note),...Object.values(q.features).map(y=>y.note)].filter(Boolean)){assert.equal(typeof en[k],'string',k);assert.doesNotMatch(en[k],/[\u4e00-\u9fff]/,k)}}
 assert.match(read('site/src/config.ts'),/"desktop-package-managers", "runtime-version-managers", "python-package-managers", "javascript-package-managers", "native-build-tools", "cli-frameworks"/);assert.match(read('site/src/pages/c/[slug].astro'),/data-runtime-version-managers-notes/);
});
