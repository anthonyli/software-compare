import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const read=p=>fs.readFileSync(new URL('../../'+p,import.meta.url),'utf8'),json=p=>JSON.parse(read(p)),cat=json('categories/api-sdk-generators.json'),en=json('site/src/i18n/api-sdk-generators-en.json'),logo=json('site/src/lib/product-logo-sources.json');
test('API SDK generation distinguishes static typing, languages, runtime and privacy',()=>{
 const [gen,k,o,h,t,g]=cat.products;
 assert.deepEqual(cat.products.map(x=>x.id),['openapi-generator','kiota','orval','hey-api','openapi-typescript','oapi-codegen']);
 assert.match(gen.free_tier_limits,/3.1 仍标为 beta/);assert.equal(gen.features.server_stub.value,'yes');
 assert.match(k.free_tier_limits,/KIOTA_CLI_TELEMETRY_OPTOUT=true/);assert.match(k.free_tier_limits,/仍为预览/);assert.equal(k.features.server_stub.value,'no');
 assert.match(o.free_tier_limits,/22.19\+/);assert.equal(o.features.mock_generation.value,'yes');
 assert.match(h.price_summary,/价格未公布/);assert.match(h.free_tier_limits,/Python 目前早期访问/);
 assert.equal(t.maintenance_status,'停止维护');assert.match(t.free_tier_limits,/不再接收未来更新/);assert.equal(t.features.runtime_validation.value,'no');assert.equal(t.features.client_sdk.value,'partial');
 assert.match(g.free_tier_limits,/Go 1.26\+/);assert.match(g.free_tier_limits,/远程引用默认拒绝/);assert.match(g.free_tier_limits,/不能据此推断完整 3.2 支持/);
 for(const x of cat.products){assert.ok(x.github_stars===null||Number.isInteger(x.github_stars));assert.equal(logo[x.id],undefined);assert.deepEqual(Object.keys(x.features),cat.features.map(y=>y.key));for(const k of [x.summary,x.price_summary,x.free_tier_limits,x.latest_release_date_note,...x.prices.map(y=>y.note),...Object.values(x.features).map(y=>y.note)].filter(Boolean)){assert.equal(typeof en[k],'string',k);assert.doesNotMatch(en[k],/[\u4e00-\u9fff]/,k)}}
 assert.match(read('site/src/config.ts'),/"api-spec-quality", "api-sdk-generators", "performance-test-tools"/);assert.match(read('site/src/pages/c/[slug].astro'),/data-api-sdk-generators-notes/);
});
