import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const read=p=>fs.readFileSync(new URL('../../'+p,import.meta.url),'utf8'),json=p=>JSON.parse(read(p)),cat=json('categories/host-configuration-management.json'),en=json('site/src/i18n/host-configuration-management-en.json'),logo=json('site/src/lib/product-logo-sources.json');
test('host configuration management distinguishes agents, licensing, support and preview',()=>{
 const [a,s,p,o,c,f,r]=cat.products;
 assert.deepEqual(cat.products.map(x=>x.id),['ansible','salt','puppet','openvox','chef-infra-client','cfengine','rudder']);
 assert.equal(a.features.resident_agent.value,'no');assert.equal(a.features.agentless.value,'yes');assert.match(a.free_tier_limits,/不支持原生 Windows 控制端/);
 assert.equal(s.features.resident_agent.value,'yes');assert.equal(s.features.agentless.value,'yes');assert.match(s.free_tier_limits,/一次性的旧 STS/);
 assert.match(p.free_tier_limits,/不能用于生产/);assert.equal(p.maintenance_status,'公开发行更新有限');assert.match(p.free_tier_limits,/2024-10-22/);
 assert.match(o.free_tier_limits,/独立版本/);assert.match(o.free_tier_limits,/PostgreSQL 14\+/);
 assert.match(c.free_tier_limits,/源码 Apache-2.0 授权不是官方二进制免费商用/);assert.match(c.free_tier_limits,/2026-11-30 EOL/);
 assert.match(f.free_tier_limits,/不推荐生产使用/);assert.equal(f.features.windows_targets.value,'paid');
 assert.equal(r.features.windows_targets.value,'paid');assert.match(r.free_tier_limits,/首年引导费用/);
 for(const x of cat.products){assert.ok(x.github_stars===null||Number.isInteger(x.github_stars));if(x.id==='salt'){assert.equal(logo[x.id],'https://raw.githubusercontent.com/saltstack/salt-branding-guide/809395c025c7e961484e89692530c818904ac325/logos/SaltProject_Logomark_teal.png');}else{assert.equal(logo[x.id],x.id==='openvox'?"https://github.com/voxpupuli/logos/blob/ed3a699ccea26916d70739a1bc1e90a1539ff0da/images/OpenVox/Black/openvox_bildmarke/openvox_bildmarke.svg":x.id==='puppet'?"https://commons.wikimedia.org/wiki/File:Logo-puppet-icon-reg.svg":undefined);}assert.deepEqual(Object.keys(x.features),cat.features.map(y=>y.key));for(const k of [x.summary,x.price_summary,x.free_tier_limits,x.latest_release_date_note,...x.prices.map(y=>y.note),...Object.values(x.features).map(y=>y.note)].filter(Boolean)){assert.equal(typeof en[k],'string',k);assert.doesNotMatch(en[k],/[\u4e00-\u9fff]/,k)}}
 assert.match(read('site/src/config.ts'),/"infrastructure-as-code", "host-configuration-management", "ci-cd-platforms"/);assert.match(read('site/src/pages/c/[slug].astro'),/data-host-configuration-management-notes/);
});
