import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const read=p=>fs.readFileSync(new URL('../../'+p,import.meta.url),'utf8'),json=p=>JSON.parse(read(p)),cat=json('categories/desktop-package-managers.json'),en=json('site/src/i18n/desktop-package-managers-en.json'),logo=json('site/src/lib/product-logo-sources.json');
test('desktop package managers distinguish application costs, privilege, manifests and rollback limits',()=>{
 const [b,m,n,w,s,c]=cat.products;
 assert.deepEqual(cat.products.map(x=>x.id),['homebrew','macports','nix-package-manager','winget','scoop','chocolatey']);
 assert.equal(b.license,'BSD-2-Clause');assert.match(b.free_tier_limits,/Intel 为 Tier 3/);assert.match(b.free_tier_limits,/Brewfile 不提供完整版本锁文件/);assert.equal(b.features.version_pin.value,'partial');
 assert.equal(m.latest_release,'2.12.7');assert.equal(m.features.rollback.value,'yes');assert.match(m.free_tier_limits,/inactive/);
 assert.equal(n.license,'LGPL-2.1-or-later');assert.match(n.free_tier_limits,/不等同 NixOS/);assert.match(n.free_tier_limits,/垃圾回收/);
 assert.equal(w.features.user_scope.value,'partial');assert.match(w.free_tier_limits,/telemetry\.disable/);
 assert.equal(s.license,'MIT OR Unlicense');assert.match(s.free_tier_limits,/不是|不要把 portable 目录当作/);
 assert.equal(c.prices.find(p=>p.plan.includes('个人 Pro')).price,'96');assert.equal(c.prices.find(p=>p.plan.includes('Business')).price,'1800');assert.match(c.free_tier_limits,/不得用于组织/);assert.equal(c.pricing_model,'免费增值');
 for(const p of cat.products){assert.equal(p.open_source,true);assert.equal(logo[p.id],p.id==='nix-package-manager'?"https://github.com/NixOS/nixos-artwork/blob/9d2cdedd73d64a068214482902adea3d02783ba8/logo/nix-snowflake-colours.svg":p.id==='homebrew'?"https://raw.githubusercontent.com/Homebrew/brew.sh/8243ae3a03b57674b99567b304387bc89a8b44d8/assets/img/homebrew.svg":p.id==='macports'?"https://raw.githubusercontent.com/macports/macports-www/ce1b2a9e1b20885b8c0f24e136014ecb8eea9f44/img/macports-avatar.svg":p.id==='scoop'?"https://raw.githubusercontent.com/ScoopInstaller/scoopinstaller.github.io/335d043bd4abf953ce549d0e02c9cce9683fa2e3/public/logo/scoop.svg":undefined);assert.deepEqual(Object.keys(p.features),cat.features.map(x=>x.key));for(const k of [p.summary,p.price_summary,p.free_tier_limits,p.latest_release_date_note,...p.prices.map(y=>y.note),...Object.values(p.features).map(y=>y.note)].filter(Boolean)){assert.equal(typeof en[k],'string',k);assert.doesNotMatch(en[k],/[\u4e00-\u9fff]/,k)}}
 assert.match(read('site/src/config.ts'),/"cli-task-runners", "desktop-package-managers", "runtime-version-managers", "python-package-managers", "javascript-package-managers", "native-build-tools", "cli-frameworks"/);assert.match(read('site/src/pages/c/[slug].astro'),/data-desktop-package-managers-notes/);
});
