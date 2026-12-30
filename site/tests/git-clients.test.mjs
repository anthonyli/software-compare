import assert from 'node:assert/strict';
import fs from 'node:fs';
import { test } from 'node:test';

const read = path => JSON.parse(fs.readFileSync(new URL('../../' + path, import.meta.url), 'utf8'));
const category = read('categories/git-clients.json');

test('Git client products preserve price, platform and workflow boundaries', () => {
  const [desktop, fork, cola] = category.products;
  assert.deepEqual(category.products.map(product => product.id), ['github-desktop', 'fork-git-client', 'git-cola', 'sourcetree', 'gitbutler', 'gitkraken-desktop', 'smartgit', 'tortoisegit', 'lazygit', 'sublime-merge', 'gitui', 'tig', 'tower-git-client', 'gitup', 'git-extensions', 'gittyup']);
  assert.deepEqual(desktop.platforms, ['Windows', 'macOS']);
  assert.equal(desktop.license, 'MIT');
  assert.equal(desktop.features.interactive_rebase.value, 'partial');
  assert.match(desktop.features.pull_request_workflow.note, /默认浏览器.*提交/);
  assert.equal(fork.open_source, false);
  assert.equal(fork.prices[0].price, '59.99');
  assert.equal(fork.prices[0].period, 'lifetime');
  assert.match(fork.free_tier_limits, /免费试用.*长期使用需买许可证.*三台/);
  assert.equal(fork.features.merge_conflict_resolution.value, 'yes');
  assert.equal(cola.license, 'GPL-2.0');
  assert.ok(cola.platforms.includes('Linux'));
  assert.equal(cola.features.interactive_rebase.value, 'yes');
  assert.equal(cola.features.merge_conflict_resolution.value, 'partial');
  assert.match(cola.features.merge_conflict_resolution.note, /git mergetool/);
  assert.equal(cola.features.pull_request_workflow.value, 'unknown');
  for (const product of category.products) {
    assert.deepEqual(Object.keys(product.features), category.features.map(feature => feature.key));
    assert.ok(product.sources.length >= 4);
    assert.equal(product.github_stars, null);
  }
});

test('Git client data has English translations for all public Chinese copy', () => {
  const en = { ...read('site/src/i18n/content-en.json'), ...read('site/src/i18n/public-content-en.json'), ...read('site/src/i18n/git-clients-en.json') };
  const strings = value => typeof value === 'string'
    ? [value]
    : value && typeof value === 'object' ? Object.values(value).flatMap(strings) : [];
  const { category_name_zh, ...translatable } = category;
  for (const label of strings(translatable).filter(value => /[\u4e00-\u9fff]/.test(value))) assert.ok(en[label], label);
});

test('Sourcetree and GitButler keep free downloads separate from open-source status', () => {
  const byId = Object.fromEntries(category.products.map(product => [product.id, product]));
  const sourcetree = byId.sourcetree;
  assert.deepEqual(sourcetree.platforms, ['Windows', 'macOS']);
  assert.equal(sourcetree.open_source, false);
  assert.equal(sourcetree.pricing_model, '完全免费');
  assert.equal(sourcetree.features.interactive_rebase.value, 'yes');
  assert.equal(sourcetree.features.merge_conflict_resolution.value, 'partial');
  const gitbutler = byId.gitbutler;
  assert.equal(gitbutler.license, 'FSL-1.1-MIT');
  assert.equal(gitbutler.open_source, false);
  assert.equal(gitbutler.pricing_model, '完全免费');
  assert.equal(gitbutler.features.partial_staging.value, 'partial');
  assert.equal(gitbutler.features.interactive_rebase.value, 'partial');
  assert.match(gitbutler.free_tier_limits, /公开满两年后才附加 MIT 授权/);
  assert.match(gitbutler.features.local_branches.note, /不是多个独立工作树/);
  assert.match(gitbutler.features.partial_staging.note, /CLI 和 TUI/);
  assert.match(gitbutler.features.pull_request_workflow.note, /仍需远端授权/);
});

test('GitKraken and SmartGit distinguish repository scope from license eligibility', () => {
  const byId = Object.fromEntries(category.products.map(product => [product.id, product]));
  const kraken = byId['gitkraken-desktop'];
  assert.match(kraken.price_summary, /本地仓库与公开远端.*私有远端需付费/);
  assert.match(kraken.features.interactive_rebase.note, /不对合并提交/);
  assert.match(kraken.free_tier_limits, /GitKraken\.dev/);
  const smart = byId.smartgit;
  assert.match(smart.free_tier_limits, /个人无偿非商业.*企业集成.*教育许可.*用途核验/);
  assert.equal(smart.features.pull_request_workflow.value, 'partial');
  assert.match(smart.features.merge_conflict_resolution.note, /内置三栏/);
  for (const product of [kraken, smart]) {
    assert.equal(product.open_source, false);
    assert.deepEqual(product.platforms, ['Windows', 'macOS', 'Linux']);
    assert.equal(product.prices.length, 1);
    assert.equal(product.prices[0].price, '免费');
  }
});

test('TortoiseGit distinguishes Explorer integration, experimental staging, and hosted pull requests', () => {
  const product = category.products.find(product => product.id === 'tortoisegit');
  assert.deepEqual(product.platforms, ['Windows']);
  assert.equal(product.open_source, true);
  assert.equal(product.license, 'GPL-2.0');
  assert.equal(product.pricing_model, '完全免费');
  assert.match(product.price_summary, /个人和商业环境/);
  assert.match(product.free_tier_limits, /Windows 10.*另装 Git/);
  assert.equal(product.features.partial_staging.value, 'partial');
  assert.match(product.features.partial_staging.note, /实验功能/);
  assert.equal(product.features.interactive_rebase.value, 'yes');
  assert.match(product.features.merge_conflict_resolution.note, /三栏 TortoiseGitMerge/);
  assert.equal(product.features.pull_request_workflow.value, 'unknown');
  assert.match(product.features.pull_request_workflow.note, /文本摘要.*不等于/);
  assert.equal(product.latest_release, null);
});

test('Lazygit remains a local terminal client with partial hosted PR workflow', () => {
  const p = category.products.find(product => product.id === 'lazygit');
  assert.deepEqual(p.platforms, ['macOS', 'Windows', 'Linux', 'FreeBSD']);
  assert.equal(p.license, 'MIT');
  assert.equal(p.features.partial_staging.value, 'yes');
  assert.equal(p.features.interactive_rebase.value, 'yes');
  assert.equal(p.features.pull_request_workflow.value, 'partial');
  assert.match(p.features.pull_request_workflow.note, /上游.*浏览器里提交.*不等于在终端内完成审阅/);
  assert(p.sources.includes('https://github.com/jesseduffield/lazygit/releases/tag/v0.67.0'));
});

test('Sublime Merge distinguishes evaluation, licensing, and hosted review', () => {
  const p = category.products.find(product => product.id === 'sublime-merge');
  assert.deepEqual(p.platforms, ['Windows', 'macOS', 'Linux']);
  assert.equal(p.open_source, false);
  assert.match(p.free_tier_limits, /没有强制试用时限.*持续使用须购买许可证/);
  assert.match(p.price_summary, /三年更新.*更新期内最后版本/);
  assert.deepEqual(p.prices.map(row => [row.price, row.currency, row.period]), [['99', 'USD', 'lifetime'], ['75', 'USD', 'year']]);
  assert.equal(p.features.pull_request_workflow.value, 'unknown');
});

test('GitUI and Tig retain terminal client, roadmap, external-workflow and license boundaries',()=>{
 const find=id=>category.products.find(p=>p.id===id), a=find('gitui'),b=find('tig');
 for(const p of [a,b]) {
  assert.equal(p.open_source,true);
  assert.equal(p.pricing_model,'完全免费');
  assert.equal(p.features.local_branches.value,'yes');
  assert.equal(p.features.partial_staging.value,'yes');
  assert.equal(p.features.pull_request_workflow.value,'unknown');
  assert.equal(p.collected_at,'2026-12-24');
 }
 assert.equal(a.license,'MIT');
 assert.equal(a.features.interactive_rebase.value,'no');
 assert.equal(a.features.merge_conflict_resolution.value,'unknown');
 assert.match(a.free_tier_limits,/Git LFS 和 sparse repo 尚不支持/);
 assert.equal(b.license,'GPL-2.0-or-later');
 assert.equal(b.features.interactive_rebase.value,'partial');
 assert.match(b.features.interactive_rebase.note,/git rebase -i/);
 assert.equal(b.features.merge_conflict_resolution.value,'partial');
 assert.match(b.features.merge_conflict_resolution.note,/外部 git-mergetool/);
 assert.match(b.free_tier_limits,/2.6.1.*2.6.0/);
});

test('Tower and three open-source Git clients retain stable release and capability boundaries', () => {
  const byId = Object.fromEntries(category.products.map(p => [p.id, p]));
  const tower = byId['tower-git-client'];
  assert.equal(tower.open_source, false);
  assert.match(tower.free_tier_limits, /30 天 Pro 试用.*Mac 18\.6.*Windows 16\.0 尚未提供.*均需付费/);
  assert.deepEqual(tower.prices.slice(1).map(p => [p.price,p.period]), [['69','year'],['129','year'],['149','year']]);
  assert.match(tower.features.pull_request_workflow.note, /自建服务需 Pro.*Azure DevOps 评论只读/);
  assert.equal(byId.gitup.license, 'GPL-3.0');
  assert.equal(byId.gitup.features.merge_conflict_resolution.value, 'partial');
  assert.equal(byId.gitup.features.pull_request_workflow.value, 'unknown');
  assert.deepEqual(byId['git-extensions'].platforms, ['Windows']);
  assert.equal(byId['git-extensions'].features.pull_request_workflow.value, 'partial');
  assert.match(byId['git-extensions'].free_tier_limits, /x64 和 ARM64.*旧版 Mono/);
  assert.deepEqual(byId.gittyup.platforms, ['Linux']);
  assert.match(byId.gittyup.free_tier_limits, /稳定 v2\.0\.0.*Linux AppImage 和 Flatpak.*开发版不计/);
  assert.equal(byId.gittyup.features.interactive_rebase.value, 'unknown');
  assert.equal(byId.gittyup.features.pull_request_workflow.value, 'unknown');
  const logoSources = read('site/src/lib/product-logo-sources.json');
  assert.equal(logoSources['tower-git-client'], 'https://downloads.git-tower.com/press/tower-dock-icon.zip');
  const notice = fs.readFileSync(new URL('../../site/public/licenses/product-logos/tower-git-client.txt', import.meta.url),'utf8');
  assert.match(notice, /tower-dock-icon-light\.png/);
  for (const id of ['gitup','git-extensions','gittyup']) assert.ok(!Object.hasOwn(logoSources,id));
});
