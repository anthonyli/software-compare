import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const read=p=>JSON.parse(fs.readFileSync(new URL('../../'+p,import.meta.url),'utf8'));
const c=read('categories/dependency-update-automation.json'),en=read('site/src/i18n/dependency-update-automation-en.json');
const [d,r,n,u]=c.products;
test('dependency update automation distinguishes core, native service, lockfiles, security updates and script previews',()=>{
 assert.deepEqual(c.products.map(p=>p.id),['dependabot','renovate','npm-check-updates','updatecli']);
 for(const p of c.products){assert.deepEqual(Object.keys(p.features),c.features.map(f=>f.key));assert(p.sources.length>=3)}
 assert.equal(d.license,'MIT');assert.match(d.free_tier_limits,/默认版本冷却期 3 天/);assert.match(d.free_tier_limits,/独立 CLI 只产生变更差异/);assert.match(d.free_tier_limits,/固定10个开放 PR/);
 assert.equal(r.license,'AGPL-3.0-only');assert.match(c.notes,/冷却期不等于限制锁文件中所有间接依赖/);assert.match(d.free_tier_limits,/不能据此认为锁文件中所有间接依赖/);assert.match(n.free_tier_limits,/随后包管理器解析出的间接依赖/);assert.match(r.free_tier_limits,/截止日期冲突时可能警告后重试/);assert(r.sources.includes('https://docs.renovatebot.com/key-concepts/minimum-release-age/'));assert.match(r.free_tier_limits,/组织1并发/);assert.match(r.free_tier_limits,/闭源 EULA/);assert.match(r.free_tier_limits,/vulnerabilityAlerts 依赖 GitHub/);
 assert.equal(n.license,'Apache-2.0');assert.match(n.free_tier_limits,/doctor 模式会实际安装及运行测试/);assert.equal(n.features.pr.value,'no');
 assert.equal(u.license,'Apache-2.0');assert.match(u.free_tier_limits,/pipeline diff 仍会运行 shell 插件/);assert.equal(u.features.custom.value,'yes');
});
test('dependency update facts have bilingual notes and developer grouping',()=>{
 for(const x of [c.notes,...c.products.flatMap(p=>[p.summary,p.price_summary,p.free_tier_limits,p.latest_release_date_note,...p.prices.map(x=>x.note),...Object.values(p.features).map(x=>x.note)])]){assert.equal(typeof en[x],'string',x);assert(en[x].length>0);assert.doesNotMatch(en[x],/[\u4e00-\u9fff]/,x)}
 const t=p=>fs.readFileSync(new URL('../../'+p,import.meta.url),'utf8');
 assert.match(t('site/src/config.ts'),/"package-artifact-repositories", "dependency-update-automation", "software-vulnerability-scanners"/);
 assert.match(t('site/src/i18n/labels.ts'),/"dependency-update-automation": \{ zh: "依赖版本更新自动化", en: "Dependency update automation" \}/);
 assert.match(t('site/public/categories/dependency-update-automation.svg'),/viewBox="0 0 480 260"/);
});
