import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const read=p=>fs.readFileSync(new URL('../../'+p,import.meta.url),'utf8'),json=p=>JSON.parse(read(p)),cat=json('categories/infrastructure-as-code.json'),en=json('site/src/i18n/infrastructure-as-code-en.json'),logo=json('site/src/lib/product-logo-sources.json');
test('infrastructure tools distinguish source-available, state and secrets, previews and reconciliation',()=>{
 const [t,o,p,x,a,b]=cat.products;
 assert.deepEqual(cat.products.map(x=>x.id),['terraform','opentofu','pulumi','crossplane','aws-cdk','azure-bicep']);
 assert.equal(t.open_source,false);assert.match(t.license,/BUSL-1.1/);assert.match(t.free_tier_limits,/不是 CLI 限额/);assert.match(t.free_tier_limits,/本地默认明文/);
 assert.equal(o.open_source,true);assert.equal(o.features.secret_encryption.value,'yes');assert.match(o.free_tier_limits,/失去密钥不可读/);
 assert.equal(p.prices[2].price,'40');assert.equal(p.prices[3].price,'400');assert.match(p.free_tier_limits,/不能仅按这个资源数推断整月包费/);assert.match(p.free_tier_limits,/组件和栈也计数/);
 assert.equal(x.features.reconcile.value,'yes');assert.match(x.free_tier_limits,/不能|不可/);
 assert.equal(a.features.multi_cloud.value,'no');assert.match(a.free_tier_limits,/CLI\/Toolkit 发行独立/);
 assert.equal(b.features.state_backend.value,'no');assert.match(b.free_tier_limits,/需要与部署相同的 Azure 权限/);
 for(const x of cat.products){assert.ok(x.github_stars===null||Number.isInteger(x.github_stars));assert.equal(logo[x.id],x.id==='pulumi'?'https://brand.pulumi.com/pulumi-brand-assets.zip':undefined,x.id);assert.deepEqual(Object.keys(x.features),cat.features.map(y=>y.key));for(const k of [x.summary,x.price_summary,x.free_tier_limits,x.latest_release_date_note,...x.prices.map(y=>y.note),...Object.values(x.features).map(y=>y.note)].filter(Boolean)){assert.equal(typeof en[k],'string',k);assert.doesNotMatch(en[k],/[\u4e00-\u9fff]/,k)}}
 assert.match(read('site/src/config.ts'),/"kubernetes-clients", "infrastructure-as-code", "host-configuration-management", "ci-cd-platforms"/);assert.match(read('site/src/pages/c/[slug].astro'),/data-infrastructure-as-code-notes/);
});
