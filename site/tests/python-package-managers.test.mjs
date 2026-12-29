import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const read=p=>fs.readFileSync(new URL('../../'+p,import.meta.url),'utf8'),json=p=>JSON.parse(read(p)),cat=json('categories/python-package-managers.json'),en=json('site/src/i18n/python-package-managers-en.json'),logo=json('site/src/lib/product-logo-sources.json');
test('Python package managers distinguish project locks, application isolation and channel terms',()=>{
 const [p,u,o,d,e,c,x,i]=cat.products;
 assert.deepEqual(cat.products.map(x=>x.id),['pip','uv','poetry','pdm','pipenv','conda','pixi','pipx']);
 assert.equal(p.features.lockfile.value,'partial');assert.equal(p.features.multi_platform_lock.value,'no');assert.match(p.free_tier_limits,/实验功能/);
 assert.equal(u.license,'MIT OR Apache-2.0');assert.equal(u.features.python_install.value,'yes');assert.match(u.free_tier_limits,/内容寻址缓存/);
 assert.equal(o.features.python_install.value,'partial');assert.match(o.free_tier_limits,/仍标记实验性/);
 assert.equal(d.features.python_install.value,'yes');assert.match(d.free_tier_limits,/PEP 751/);
 assert.equal(e.features.python_install.value,'partial');assert.match(e.free_tier_limits,/pyenv 或 asdf/);
 assert.equal(c.license,'BSD-3-Clause');assert.equal(c.features.multi_platform_lock.value,'yes');assert.match(c.free_tier_limits,/26\.5 起原生/);assert.match(c.free_tier_limits,/不超过 200/);assert.match(c.free_tier_limits,/conda-forge/);
 assert.match(x.free_tier_limits,/0\.87\.0 修正 v7/);assert.equal(x.features.non_python.value,'yes');
 assert.equal(i.features.project_manifest.value,'no');assert.equal(i.features.app_tools.value,'yes');assert.match(i.free_tier_limits,/默认 never/);
 for(const q of cat.products){assert.equal(q.open_source,true);assert.equal(logo[q.id],({pipenv:"https://raw.githubusercontent.com/pypa/pipenv/b756d98826f989fba1393b2a4bd233d785ec663b/docs/_static/pipenv.png",pdm:"https://raw.githubusercontent.com/pdm-project/pdm/222ed8a3f8cc1a4d67b97ad76309c8da5f131c13/docs/assets/logo.svg",pipx:"https://raw.githubusercontent.com/pypa/pipx/0804e40807c333b5fac3a3432747054ae26eed91/logo.svg"})[q.id]);assert.deepEqual(Object.keys(q.features),cat.features.map(x=>x.key));for(const k of [q.summary,q.price_summary,q.free_tier_limits,q.latest_release_date_note,...q.prices.map(y=>y.note),...Object.values(q.features).map(y=>y.note)].filter(Boolean)){assert.equal(typeof en[k],'string',k);assert.doesNotMatch(en[k],/[\u4e00-\u9fff]/,k)}}
 assert.match(read('site/src/config.ts'),/"runtime-version-managers", "python-package-managers", "javascript-package-managers", "native-build-tools", "cli-frameworks"/);assert.match(read('site/src/pages/c/[slug].astro'),/data-python-package-managers-notes/);
});
