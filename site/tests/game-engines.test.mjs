import {test} from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
const read=p=>JSON.parse(fs.readFileSync(new URL('../../'+p,import.meta.url),'utf8'));const c=read('categories/game-engines.json'),e=read('site/src/i18n/game-engines-en.json'),logos=read('site/src/lib/product-logo-sources.json');
test('Game engine comparison distinguishes current licensing, source access, editor and target platform scope',()=>{
const [godot,unity,ue,defold,bevy,cocos]=c.products;
assert.deepEqual(c.products.map(x=>x.id),['godot-engine','unity-engine','unreal-engine','defold','bevy-engine','cocos-creator']);
assert.match(godot.free_tier_limits,/Godot 4 C# 项目不能导出 Web/);assert.match(godot.free_tier_limits,/计划 2027 年免费向获授权开发者/);assert.equal(godot.features.console_export.value,'partial');
assert.equal(unity.github_url,null);assert.equal(unity.prices[1].price,'2310');assert.equal(unity.prices[1].period,'year');assert.equal(unity.prices[2].price,'210');assert.match(unity.price_summary,/US\$2,520/);assert.match(unity.free_tier_limits,/不超过 US\$200,000/);assert.equal(unity.features.console_export.value,'paid');
assert.equal(ue.open_source,false);assert.match(ue.free_tier_limits,/低于 US\$10M 可豁免席位/);assert.match(ue.free_tier_limits,/旧 5.8 EULA 的 US\$1M 席位门槛不要混用/);assert.equal(ue.features.web_export.value,'partial');assert.equal(ue.prices[2].price,'1850');assert.equal(ue.prices[2].period,'year');
assert.equal(defold.open_source,false);assert.match(defold.free_tier_limits,/禁止商业化原引擎\/编辑器/);assert.match(defold.free_tier_limits,/1.14.0 起 Xbox/);assert.match(defold.free_tier_limits,/欧洲构建服务器/);
assert.equal(bevy.features.visual_editor.value,'partial');assert.equal(bevy.features.console_export.value,'unknown');assert.match(bevy.free_tier_limits,/完整第一方可视化场景编辑器仍在开发/);
assert.equal(cocos.open_source,false);assert.equal(cocos.features.engine_source.value,'partial');assert.match(cocos.free_tier_limits,/Creator 编辑器程序非开源/);assert.match(cocos.free_tier_limits,/正式发行 3.8.8，另有 v3.8.9 标签/);
for(const x of c.products){assert.deepEqual(Object.keys(x.features),c.features.map(y=>y.key));for(const k of [x.summary,x.price_summary,x.free_tier_limits,...x.prices.map(y=>y.note),...Object.values(x.features).map(y=>y.note),x.latest_release_date_note].filter(Boolean)){assert.equal(typeof e[k],'string',k);assert.doesNotMatch(e[k],/[\u4e00-\u9fff]/,k)}assert.equal(logos[x.id],undefined,x.id)}
});
test('Game engines category is developer tooling with bilingual scope note',()=>{assert.match(fs.readFileSync(new URL('../src/config.ts',import.meta.url),'utf8'),/id: "dev",[\s\S]*?slugs: \[[^\]]*"game-engines"/);assert.match(fs.readFileSync(new URL('../src/pages/c/[slug].astro',import.meta.url),'utf8'),/\bdata-game-engines-notes\b/);assert.equal(typeof e[c.notes],'string')});
