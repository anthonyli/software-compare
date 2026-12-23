import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const root = new URL('../../', import.meta.url);
const read = file => JSON.parse(fs.readFileSync(new URL(file, root), 'utf8'));
const categories = [...read('data.json').categories, ...fs.readdirSync(new URL('categories/', root)).filter(f => f.endsWith('.json')).map(f => read(`categories/${f}`))];
const added = ['ai-assistants','image-editors','vector-graphics','photo-management','desktop-publishing','ai-coding','ai-image-workflows','animation-3d','animation-2d','compositing','database-clients','api-clients','audio-recorders','transcription-tools','fitness-training','cycling-tools','outdoor-navigation','file-backup','cross-border-transfers'];
const slug = c => c.category_slug || c.id;
const config = fs.readFileSync(new URL('site/src/config.ts', root), 'utf8');
const translations = { ...read('site/src/i18n/api-terminal-clients-en.json'), ...read('site/src/i18n/google-coding-en.json'), ...read('site/src/i18n/ai-coding-additions-en.json'), ...read('site/src/i18n/transcription-tools-en.json'), ...read('site/src/i18n/content-en.json'), ...read('site/src/i18n/public-content-en.json'), ...read('site/src/i18n/catalog-license-notes-en.json'), ...read('site/src/i18n/file-backup-en.json'), ...read('site/src/i18n/cycling-tools-en.json'), ...read('site/src/i18n/fitness-training-en.json'), ...read('site/src/i18n/outdoor-navigation-en.json'), ...read('site/src/i18n/animation-2d-en.json'), ...read('site/src/i18n/database-clients-en.json'), ...read('site/src/i18n/audio-recorders-en.json'), ...read('site/src/i18n/cross-border-transfers-en.json'), ...read('site/src/i18n/remote-desktop-en.json'), ...read('site/src/i18n/screen-recorder-additions-en.json') };
test('catalog category and product routes are unique', () => {
 assert.equal(new Set(categories.map(slug)).size, categories.length);
 for (const c of categories) {
  assert.match(slug(c), /^[a-z0-9-]+$/);
  const ids = c.products.map(p => p.id);
  assert.equal(new Set(ids).size, ids.length, slug(c));
  for (const id of ids) assert.match(id, /^[a-z0-9-]+$/);
 }
});
test('new categories have navigation and sourced complete comparison data', () => {
 for (const id of added) {
  const c = categories.find(c => slug(c) === id);
  assert(c, id); assert(config.includes(`"${id}"`)); assert(c.products.length > 0);
  assert.match(c.collected_at, /^\d{4}-\d{2}-\d{2}$/);
  assert(c.collected_at >= '2026-11-13');
  assert.equal(new Date(c.collected_at).toISOString().slice(0,10), c.collected_at);
  const keys = c.features.map(f => f.key); assert.equal(new Set(keys).size, keys.length);
  for (const p of c.products) {
   assert(p.sources.length > 0);
   for (const url of [p.official_url,...p.sources]) assert.match(url, /^https?:\/\//);
   assert.equal(typeof p.open_source, 'boolean'); assert(p.platforms.length > 0); assert(p.license);
   assert.deepEqual(Object.keys(p.features).sort(), [...keys].sort(), p.id);
   for (const f of Object.values(p.features)) assert(['yes','no','partial','paid','unknown','na'].includes(f.value));
  }
 }
});
test('new catalog text has English translations', () => {
 const strings = value => typeof value === 'string' ? [value] : value && typeof value === 'object' ? Object.values(value).flatMap(strings) : [];
 const newCats = categories.filter(c => added.includes(slug(c)));
 const recorders = categories.find(c => slug(c) === 'screen-recorders').products.filter(p => ['focusee','screen-studio'].includes(p.id));
 for (const text of strings([...newCats,...recorders]).filter(s => /[\u4e00-\u9fff]/.test(s))) assert(translations[text], `Missing English: ${text}`);
});
test('requested screen recorders have complete feature rows', () => {
 const c = categories.find(c => slug(c) === 'screen-recorders');
 for (const id of ['focusee','screen-studio']) {
  const items = c.products.filter(p => p.id === id); assert.equal(items.length, 1);
  assert.equal(items[0].collected_at, '2026-11-13');
  assert.deepEqual(Object.keys(items[0].features).sort(), c.feature_keys.map(f => f.key).sort());
 }
});
test('every category has a self-contained, correctly sized SVG cover', () => {
 for (const c of categories) {
  const id = slug(c);
  const path = new URL(`site/public/categories/${id}.svg`, root);
  assert(fs.existsSync(path), `Missing category cover: ${id}`);
  const svg = fs.readFileSync(path, 'utf8');
  assert.match(svg, /viewBox="0 0 480 260"/, id);
  assert.match(svg, /<\/svg>/, id);
  assert.doesNotMatch(svg, /<script\b|<foreignObject\b|(?:href|src)\s*=\s*["'](?:https?:|\/\/)/i, id);
 }
});
test('category covers retain the original illustration system, not the main-cover prompt', () => {
 for (const c of categories) {
  const id = slug(c);
  const svg = fs.readFileSync(new URL(`site/public/categories/${id}.svg`, root), 'utf8');
  assert(svg.includes(`id="dots-${id}"`), id);
  assert(svg.includes(`id="soft-${id}"`), id);
  assert(svg.includes(`id="wash-${id}"`), id);
  assert.doesNotMatch(svg, /compare-v2|id="grid"|comparison-bar brand signature/);
 }
});

test('AI navigation has exactly the three requested categories and retains local products', () => {
 const aiLine = config.split('\n').find(line => line.includes('id: "ai"'));
 for (const id of ['ai-assistants','ai-coding','ai-image-workflows']) assert(aiLine.includes(`"${id}"`));
 assert(!aiLine.includes('local-ai'));
 assert(!categories.some(c => slug(c) === 'local-ai'));
 const chat = categories.find(c => slug(c) === 'ai-assistants');
 for (const id of ['chatgpt','claude','gemini','jan','lm-studio','ollama']) assert(chat.products.some(p => p.id === id));
 assert(chat.products.length >= 12);
});

test('file backup distinguishes default checks, external scheduling and optional Borg encryption', () => {
 const category = categories.find(c => slug(c) === 'file-backup');
 const [restic, kopia, borg] = category.products;
 assert.deepEqual(category.products.map(p => p.id), ['restic', 'kopia', 'borgbackup', 'time-machine', 'windows-file-history', 'arq-7', 'duplicati', 'deja-dup', 'pika-backup', 'vorta', 'back-in-time', 'duplicacy', 'urbackup', 'rsnapshot', 'kup', 'rescuezilla']);
 assert.deepEqual(category.products.map(p => p.features.backup_schedule.value), ['no', 'yes', 'no', 'yes', 'yes', 'yes', 'yes', 'yes', 'yes', 'yes', 'yes', 'yes', 'yes', 'no', 'yes', 'no']);
 assert.match(restic.features.backup_verify.note, /默认.*--read-data/);
 assert.match(kopia.features.backup_verify.note, /默认.*--verify-files-percent=100/);
 assert.equal(borg.features.backup_encryption.value, 'partial');
 assert.match(borg.features.backup_destinations.note, /1\.4.*SSH.*不按原生 S3/);
 assert(!borg.platforms.includes('Windows'));
});

test('UrBackup separates centralized backup, disk imaging and encryption in transit', () => {
 const p = categories.find(c => slug(c) === 'file-backup').products.find(p => p.id === 'urbackup');
 assert.equal(p.license, 'AGPL-3.0-or-later');
 assert.equal(p.latest_release, '2.5.39');
 assert.match(p.summary, /服务端 2\.5\.39，包含重要安全修复.*不是客户端版本/);
 assert(p.sources.includes('https://github.com/uroni/urbackup_backend/releases/tag/2.5.39'));
 assert.match(p.summary, /客户端支持 Windows、Linux、macOS；服务端支持 Windows、Linux、FreeBSD/);
 assert.match(p.features.backup_snapshots.note, /Windows.*磁盘镜像.*Linux.*快照配置.*macOS.*不等于整盘镜像/);
 assert.equal(p.features.backup_encryption.value, 'partial');
 assert.match(p.features.backup_encryption.note, /传输加密.*不等于.*磁盘上自动加密/);
 assert.match(p.features.backup_verify.note, /不是默认.*不代替恢复演练/);
});

test('Time Machine distinguishes local and network storage, verification and migration', () => {
 const p = categories.find(c => slug(c) === 'file-backup').products.find(p => p.id === 'time-machine');
 assert.deepEqual(p.platforms, ['macOS']);
 assert.equal(p.open_source, false);
 assert.match(p.free_tier_limits, /APFS.*同盘/);
 assert.equal(p.features.backup_encryption.value, 'partial');
 assert.match(p.features.backup_destinations.note, /SMB NAS.*不直连 S3/);
 assert.equal(p.features.backup_retention.value, 'partial');
 assert.match(p.features.backup_restore.note, /不是启动盘克隆/);
 assert.equal(p.features.backup_verify.value, 'partial');
 assert.match(p.features.backup_verify.note, /网络备份.*不替代恢复演练/);
});

test('Windows File History is not a cloud sync or a system image', () => {
 const p = categories.find(c => slug(c) === 'file-backup').products.find(p => p.id === 'windows-file-history');
 assert.deepEqual(p.platforms, ['Windows']);
 assert.match(p.free_tier_limits, /加入库.*不是 OneDrive 同步或系统映像/);
 assert.equal(p.features.backup_encryption.value, 'unknown');
 assert.equal(p.features.backup_verify.value, 'unknown');
 assert.match(p.features.backup_destinations.note, /外接盘或网络位置.*不直连 S3/);
 assert.match(p.features.backup_restore.note, /其他位置.*覆盖/);
});

test('Arq separates optional cloud recall, storage plans and destination-dependent verification', () => {
 const p = categories.find(c => slug(c) === 'file-backup').products.find(p => p.id === 'arq-7');
 assert.deepEqual(p.platforms, ['macOS', 'Windows']);
 assert.deepEqual(p.prices.map(({ price, period }) => [price, period]), [['59.99', 'once'], ['69.99', 'year']]);
 assert.match(p.price_summary, /存储自备.*5 台.*1 TB/);
 assert.match(p.free_tier_limits, /占位符.*保持登录/);
 assert.equal(p.features.backup_encryption.value, 'partial');
 assert.equal(p.features.backup_verify.value, 'partial');
 assert.match(p.features.backup_verify.note, /NAS 或 SFTP/);
});

test('Duplicati keeps the local client, hosted Console and recovery credentials separate', () => {
 const p = categories.find(c => slug(c) === 'file-backup').products.find(p => p.id === 'duplicati');
 assert.deepEqual(p.platforms, ['Windows', 'macOS', 'Linux']);
 assert.equal(p.license, 'MIT');
 assert.match(p.price_summary, /免费且不限容量.*Console.*2 台机器.*200 次备份/);
 assert.match(p.free_tier_limits, /配置文件口令可能不同/);
 assert.equal(p.features.backup_encryption.value, 'partial');
 assert.match(p.features.backup_restore.note, /没有原机的本地数据库.*存储访问凭据及备份口令/);
 assert.match(p.features.backup_verify.note, /抽样验证.*不等于.*实际恢复文件/);
});

test('Duplicacy keeps free restores separate from new GUI backups and commercial CLI use', () => {
 const p = categories.find(c => slug(c) === 'file-backup').products.find(p => p.id === 'duplicacy');
 assert.equal(p.open_source, false);
 assert.match(p.free_tier_limits, /家用电脑用 CLI.*商业 CLI.*恢复.*不用许可证.*不等于用 Web 界面免费创建新备份/);
 assert.equal(p.features.backup_schedule.value, 'yes');
 assert.match(p.features.backup_schedule.note, /Web Edition.*CLI/);
 assert.match(p.features.backup_verify.note, /默认.*数据块存在.*文件哈希.*数据块校验/);
 assert.match(p.features.backup_verify.note, /本地已验证缓存.*不等于全量重读.*不代替实际恢复/);
 assert.match(p.price_summary, /首台首年 20 美元.*之后 5 美元\/年.*50 美元\/台\/年/);
});

test('Déjà Dup distinguishes modern Restic backups, legacy archives and subset verification', () => {
 const p = categories.find(c => slug(c) === 'file-backup').products.find(p => p.id === 'deja-dup');
 assert.deepEqual(p.platforms, ['Linux']);
 assert.equal(p.license, 'GPL-3.0-or-later');
 assert.equal(p.github_url, null);
 assert.match(p.summary, /49\.0 起新建备份使用 Restic.*Duplicity/);
 assert.match(p.features.backup_restore.note, /文件管理器.*应用内恢复界面/);
 assert.equal(p.features.backup_verify.value, 'partial');
 assert.match(p.features.backup_verify.note, /64 MiB 子集.*不等于全量/);
});

test('Pika Backup separates Borg destinations and restore permissions from app verification', () => {
 const p = categories.find(c => slug(c) === 'file-backup').products.find(p => p.id === 'pika-backup');
 assert.deepEqual(p.platforms, ['Linux']);
 assert.equal(p.github_url, null);
 assert.equal(p.license, 'GPL-3.0-only');
 assert.match(p.features.backup_destinations.note, /SFTP.*不将此视为原生 S3/);
 assert.match(p.features.backup_schedule.note, /外接盘.*桌面门户/);
 assert.match(p.features.backup_restore.note, /GNOME Files.*不会保留权限/);
 assert.equal(p.features.backup_verify.value, 'yes');
 assert.match(p.features.backup_verify.note, /勾选.*--verify-data.*完整读取.*默认不勾选/);
 assert.match(p.features.backup_verify.note, /不要勾选修复.*不代替实际恢复演练/);
 assert.match(translations[p.features.backup_verify.note], /--verify-data.*off by default/);
});

test('Vorta separates program scheduling, archive mounting and Borg data verification', () => {
 const p = categories.find(c => slug(c) === 'file-backup').products.find(p => p.id === 'vorta');
 assert.deepEqual(p.platforms, ['macOS', 'Linux']);
 assert.equal(p.license, 'GPL-3.0-only');
 assert.match(p.free_tier_limits, /WSL.*并非 Windows 原生/);
 assert.match(p.features.backup_schedule.note, /应用需保持运行/);
 assert.match(p.features.backup_restore.note, /解包.*macFUSE/);
 assert.equal(p.features.backup_verify.value, 'partial');
 assert.match(p.features.backup_verify.note, /不带 --verify-data/);
});

test('Harmony confirms separate 2D editions without guessing store prices', () => {
 const p = categories.find(c => slug(c) === 'animation-2d').products.find(p => p.id === 'toon-boom-harmony');
 assert.deepEqual(p.platforms, ['Windows', 'macOS', 'Linux']);
 assert.equal(p.open_source, false);
 assert.deepEqual(p.prices, []);
 assert.match(p.price_summary, /Essentials、Advanced、Premium.*实时商店金额未核实/);
 assert.match(p.features.raster_animation.note, /Advanced.*原生位图图层/);
 assert.equal(p.features.node_effects.value, 'partial');
 assert.match(p.features.node_effects.note, /节点视图按 Premium 计/);
});

test('Glaxnimate does not conflate partial web-format support with bitmap drawing', () => {
 const p = categories.find(c => slug(c) === 'animation-2d').products.find(p => p.id === 'glaxnimate');
 assert.equal(p.license, 'GPL-3.0-or-later');
 assert.deepEqual(p.platforms, ['Linux', 'Windows', 'macOS']);
 assert.equal(p.features.vector_animation.value, 'yes');
 assert.match(p.free_tier_limits, /不是所有特性都兼容.*SMIL/);
 assert.equal(p.features.raster_animation.value, 'unknown');
 assert.match(p.features.raster_animation.note, /位图描摹.*未确认原生位图/);
});

test('Friction records the stable release and does not count experimental Android support', () => {
 const p = categories.find(c => slug(c) === 'animation-2d').products.find(p => p.id === 'friction');
 assert.deepEqual([p.latest_release, p.latest_release_date], ['1.0.0', '2026-11-08']);
 assert.deepEqual(p.platforms, ['Windows', 'macOS', 'Linux']);
 assert.match(p.free_tier_limits, /不提供内置 Lottie.*GLES3.*不是 Android 安装包/);
 assert.match(p.latest_release_date_note, /WebM.*图像序列.*macOS 26/);
 assert.match(p.summary, /2026-11-08 公告稳定版 1\.0\.0.*WebM/);
 assert(p.sources.includes('https://friction.graphics/releases/friction-100.html'));
});

test('Back In Time distinguishes file-level reuse, SSH transport and full verification', () => {
 const p = categories.find(c => slug(c) === 'file-backup').products.find(p => p.id === 'back-in-time');
 assert.deepEqual(p.platforms, ['Linux']);
 assert.equal(p.license, 'GPL-2.0-or-later');
 assert.equal(p.latest_release, '1.6.2');
 assert.match(p.features.backup_snapshots.note, /硬链接复用，不是块级去重/);
 assert.equal(p.features.backup_encryption.value, 'partial');
 assert.match(p.features.backup_encryption.note, /SSH 保护传输.*不建议新建本地 gocryptfs/);
 assert.match(p.features.backup_schedule.note, /系统 cron/);
 assert.equal(p.features.backup_verify.value, 'unknown');
});

test('Rescuezilla distinguishes whole-disk imaging from daily file backup', () => {
 const p = categories.find(c => slug(c) === 'file-backup').products.find(p => p.id === 'rescuezilla');
 assert.equal(p.features.backup_snapshots.value, 'no');
 assert.equal(p.features.backup_restore.value, 'partial');
 assert.equal(p.features.backup_verify.value, 'partial');
 assert.match(p.free_tier_limits, /未提供 ARM64.*Apple Silicon.*覆盖目标盘/);
 assert.match(p.features.backup_verify.note, /Partclone.*raw dd.*不代替真实恢复演练/);
 for (const line of [p.summary,p.price_summary,p.free_tier_limits,...Object.values(p.features).map(f=>f.note)]) assert(translations[line], line);
});

test('cross-border account pricing stays distinct from payment gateways and merchant-of-record services', () => {
 const c = categories.find(category => slug(category) === 'cross-border-transfers');
 const [wise, payoneer, airwallex] = c.products;
 assert.deepEqual(c.products.map(p => p.id), ['wise', 'payoneer', 'airwallex']);
 assert(c.products.every(p => p.features.mor.value === 'no'));
 assert(!categories.find(category => slug(category) === 'international-payments').products.some(p => c.products.some(account => account.id === p.id)));
 assert.match(wise.features.local_details.note, /未提供本地 USD 或本地 CNY/);
 assert.match(wise.features.local_details.note, /GBP 国际收款资料.*SWIFT 收入 USD 余额.*不是美国本地 ACH/);
 assert.deepEqual([wise.prices[0].price, wise.prices[0].currency, wise.prices[0].period], ['21', 'GBP', 'once']);
 assert.match(payoneer.price_summary, /12 个月收款低于 6,000 美元/);
 assert.equal(payoneer.prices[0].period, 'year');
 assert.equal(airwallex.features.cn_personal.value, 'no');
 assert.match(airwallex.free_tier_limits, /仅适用于非中国主体/);
});

test('NoMachine v10 distinguishes paid remote hosts from free clients and legacy v9', () => {
 const p = categories.find(c => slug(c) === 'remote-desktop').products.find(p => p.id === 'nomachine');
 assert.equal(p.pricing_model, '订阅');
 assert.equal(p.verified_at, '2026-12-23');
 assert.deepEqual(p.prices.map(({price,currency,period}) => [price,currency,period]), [['24.50','USD','year'],['44.50','USD','year']]);
 assert.match(p.free_tier_limits, /v10 服务端无长期免费档.*14 天试用.*v9.*免费安装可继续使用.*移动客户端免费.*Machine ID.*单独订阅/);
 assert.equal(p.features.free_for_commercial.value, 'no');
 assert(p.sources.includes('https://kb.nomachine.com/AR03P00972'));
 for (const s of [p.price_summary,p.free_tier_limits,p.summary,p.prices[0].note,p.prices[1].plan,p.prices[1].note,p.features.free_for_commercial.note]) assert(translations[s], s);
});
