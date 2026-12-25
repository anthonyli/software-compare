import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const read=p=>JSON.parse(fs.readFileSync(new URL('../../'+p,import.meta.url),'utf8'));
const c=read('categories/cli-diff-tools.json'),en=read('site/src/i18n/cli-diff-tools-en.json'); const [delta,difft,fancy,ic]=c.products;
test('diff tools distinguish human rendering, structural analysis and repository editing',()=>{
 assert.deepEqual(c.products.map(p=>p.id),['git-delta','difftastic','diff-so-fancy','icdiff']);
 for(const p of c.products){assert.equal(p.open_source,true);assert.equal(p.pricing_model,'完全免费');assert.deepEqual(Object.keys(p.features),c.features.map(f=>f.key));assert(p.sources.length>=4);assert.equal(p.features.patch.value,'no')}
 assert.equal(delta.features.interactive.value,'partial');assert.equal(delta.features.write.value,'partial');assert.match(delta.free_tier_limits,/裸运行 delta 会进入实验 TUI/);assert.match(delta.free_tier_limits,/推送和 rebase/);assert.match(delta.free_tier_limits,/未列 Intel Mac 二进制/);
 assert.equal(difft.features.structural.value,'yes');assert.match(difft.free_tier_limits,/F#、Verilog 和 Smali/);assert.match(difft.free_tier_limits,/退回逐行差异/);assert.match(difft.free_tier_limits,/不是语义等价证明/);
 assert.equal(fancy.features.structural.value,'partial');assert.match(fancy.free_tier_limits,/Perl 5.14\+/);assert.match(fancy.free_tier_limits,/--patch 用于 Git interactive.diffFilter/);
 assert.equal(ic.license,'Python Software Foundation License');assert.match(ic.free_tier_limits,/--patch 是兼容选项/);assert.match(ic.latest_release_date_note,/PyPI/);
});
test('all published diff comparisons have English translations',()=>{
 for(const s of [c.notes,...c.products.flatMap(p=>[p.summary,p.price_summary,p.free_tier_limits,p.latest_release_date_note,...p.prices.map(x=>x.note),...Object.values(p.features).map(x=>x.note)])]){assert.equal(typeof en[s],'string',s);assert(en[s].length>0);assert.doesNotMatch(en[s],/[\u4e00-\u9fff]/,s)}
});
test('diff category has localized developer navigation and cover',()=>{
 const t=p=>fs.readFileSync(new URL('../../'+p,import.meta.url),'utf8');
 assert.match(t('site/src/config.ts'),/"cli-structured-data", "cli-diff-tools", "desktop-virtual-machines"/);
 assert.match(t('site/src/i18n/labels.ts'),/"cli-diff-tools": \{ zh: "命令行差异查看", en: "CLI diff viewers" \}/);
 assert.match(t('site/public/categories/cli-diff-tools.svg'),/viewBox="0 0 480 260"/);
});
