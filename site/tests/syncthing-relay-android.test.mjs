import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const read = path => JSON.parse(readFileSync(new URL(path, import.meta.url)));
test('Syncthing distinguishes encrypted relay traffic and discontinued official Android app in both languages', () => {
 const p = read('../../categories/file-sync.json').products.find(p => p.id === 'syncthing');
 const en = { ...read('../src/i18n/content-en.json'), ...read('../src/i18n/syncthing-android-en.json') };
 assert.equal(p.features.e2e_encrypt.value, 'yes');
 assert.equal(p.features.mobile.value, 'partial');
 assert(p.platforms.includes('Android'));
 assert.match(p.price_summary, /默认.*中继/);
 assert.match(p.features.e2e_encrypt.note, /密文.*IP.*设备 ID.*流量/);
 assert.match(p.features.mobile.note, /官方 Android 应用已停更/);
 for (const s of [p.summary, p.price_summary, p.prices[0].note, p.features.e2e_encrypt.note, p.features.mobile.note]) {
  assert(en[s]); assert.doesNotMatch(en[s], /[\u4e00-\u9fff]/);
  assert.doesNotMatch(s, /数据不经过开发者服务器|不经过中央服务器|有 Android 官方/);
 }
 assert.match(en[p.features.e2e_encrypt.note], /encrypted data.*IP addresses.*device IDs.*traffic volume/);
 assert.match(en[p.features.mobile.note], /official Android app has been discontinued.*community-maintained.*not as an official client/);
 assert.match(p.features.mobile.note, /F-Droid 建议 2\.2\.0\.0.*GitHub 已发布 v2\.2\.0\.1.*不能当成原应用直接升级/);
 assert.match(en[p.features.mobile.note], /F-Droid package ID differs.*not an in-place update/);

 assert.match(p.features.mobile.note, /不含同步文件.*设备私钥.*不要分享/);
 assert.match(p.features.mobile.note, /专属目录.*备份.*路径、文件和设备连接.*再卸载/);
 assert.match(en[p.features.mobile.note], /does not include synced files.*private key.*do not share/);
 assert.match(en[p.features.mobile.note], /app-specific storage.*verify folder paths, files and peer connections before uninstalling/);
 assert(p.sources.includes('https://github.com/researchxxl/syncthing-android/blob/main/wiki/migration/Switching-from-the-deprecated-official-version.md'));
 assert(p.sources.includes('https://developer.android.com/training/data-storage/app-specific'));
 assert(p.sources.includes('https://docs.syncthing.net/users/config.html'));
 assert(p.sources.includes('https://f-droid.org/en/packages/com.github.catfriend1.syncthingfork/'));
 assert(p.sources.includes('https://github.com/researchxxl/syncthing-android/releases/tag/v2.2.0.1'));
 assert(p.sources.includes('https://docs.syncthing.net/users/relaying.html'));
 assert(p.sources.includes('https://forum.syncthing.net/t/discontinuing-syncthing-android/23002'));
});
