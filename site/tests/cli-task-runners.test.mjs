import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const read=p=>JSON.parse(fs.readFileSync(new URL('../../'+p,import.meta.url),'utf8'));
const c=read('categories/cli-task-runners.json'),en=read('site/src/i18n/cli-task-runners-en.json');
const [j,t,m,g]=c.products;
test('task runners distinguish command shortcuts, freshness, artifact caching, trust and preview execution',()=>{
 assert.deepEqual(c.products.map(p=>p.id),['just-command-runner','go-task','mise','gnu-make']);
 for(const p of c.products){assert.deepEqual(Object.keys(p.features),c.features.map(f=>f.key));assert(p.sources.length>=3)}
 assert.equal(j.license,'CC0-1.0');assert.equal(j.features.incremental.value,'partial');assert.match(j.free_tier_limits,/recipes 模式执行/);
 assert.equal(t.license,'MIT');assert.match(t.free_tier_limits,/dry-run 解析动态 sh 变量/);assert.match(t.free_tier_limits,/v3.53 起远程 Taskfile 默认可用/);
 assert.equal(m.license,'MIT');assert.equal(m.features.tools.value,'yes');assert.match(m.free_tier_limits,/产物恢复缓存仍实验性/);assert.match(m.free_tier_limits,/隐式信任/);assert.match(m.free_tier_limits,/task.run_auto_install/);
 assert.equal(g.license,'GPL-3.0-or-later');assert.equal(g.github_url,null);assert.equal(g.github_stars,null);assert.match(g.free_tier_limits,/dry-run 可执行更新/);
});
test('task runner facts have bilingual notes and developer grouping',()=>{
 for(const x of [c.notes,...c.products.flatMap(p=>[p.summary,p.price_summary,p.free_tier_limits,p.latest_release_date_note,...p.prices.map(x=>x.note),...Object.values(p.features).map(x=>x.note)])]){assert.equal(typeof en[x],'string',x);assert(en[x].length>0);assert.doesNotMatch(en[x],/[\u4e00-\u9fff]/,x)}
 const t=p=>fs.readFileSync(new URL('../../'+p,import.meta.url),'utf8');
 assert.match(t('site/src/config.ts'),/"mobile-app-ui-testing", "cli-task-runners", "desktop-package-managers", "runtime-version-managers", "python-package-managers", "javascript-package-managers", "native-build-tools", "cli-frameworks"/);
 assert.match(t('site/src/i18n/labels.ts'),/"cli-task-runners": \{ zh: "项目命令与任务编排 CLI", en: "Project command and task runner CLIs" \}/);
 assert.match(t('site/public/categories/cli-task-runners.svg'),/viewBox="0 0 480 260"/);
});
