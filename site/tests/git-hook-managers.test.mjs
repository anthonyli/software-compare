import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const read=p=>JSON.parse(fs.readFileSync(new URL('../../'+p,import.meta.url),'utf8'));
const c=read('categories/git-hook-managers.json'),en=read('site/src/i18n/git-hook-managers-en.json');
const [p,l,h,k]=c.products;
test('git hook managers distinguish hook scheduling, auto-fixes, multi-ref and remote config boundaries',()=>{
 assert.deepEqual(c.products.map(p=>p.id),['pre-commit','lefthook','husky','prek']);
 for(const p of c.products){assert.equal(p.license,'MIT');assert.deepEqual(Object.keys(p.features),c.features.map(f=>f.key));assert(p.sources.length>=3)}
 assert.equal(p.features.parallel.value,'partial');assert.match(p.free_tier_limits,/首个符合条件的引用/);assert.equal(p.prices.find(p=>p.plan==='Hosted Startup').price,'20');
 assert.equal(l.features.envs.value,'no');assert.match(l.free_tier_limits,/refetch 失败时记录警告/);assert.match(l.free_tier_limits,/stage_fixed 只在 pre-commit/);
 assert.equal(h.features.parallel.value,'partial');assert.match(h.free_tier_limits,/GUI 使用说明/);assert.equal(h.latest_release,'9.1.7');
 assert.equal(k.features.builtin.value,'yes');assert.match(k.free_tier_limits,/只检查第一个有待检查提交的引用/);assert.match(k.free_tier_limits,/不能保证原工具读取/);
});
test('git hook manager facts have bilingual notes and developer grouping',()=>{
 for(const x of [c.notes,...c.products.flatMap(p=>[p.summary,p.price_summary,p.free_tier_limits,p.latest_release_date_note,...p.prices.map(x=>x.note),...Object.values(p.features).map(x=>x.note)])]){assert.equal(typeof en[x],'string',x);assert(en[x].length>0);assert.doesNotMatch(en[x],/[\u4e00-\u9fff]/,x)}
 const t=p=>fs.readFileSync(new URL('../../'+p,import.meta.url),'utf8');
 assert.match(t('site/src/config.ts'),/"git-code-hosting", "git-hook-managers", "remote-desktop"/);
 assert.match(t('site/src/i18n/labels.ts'),/"git-hook-managers": \{ zh: "Git 钩子与提交检查", en: "Git hook managers and commit checks" \}/);
 assert.match(t('site/public/categories/git-hook-managers.svg'),/viewBox="0 0 480 260"/);
});
