import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const read = p => JSON.parse(readFileSync(new URL('../../'+p, import.meta.url)));
const cat = read('categories/note-taking.json');
const m = cat.products.find(p => p.id==='memos');
const en = {...read('site/src/i18n/content-en.json'), ...read('site/src/i18n/public-content-en.json')};
test('Memos distinguishes stable release, pre-release offline and the mobile web app', () => {
  assert.equal(cat.products.filter(p => p.id==='memos').length, 1);
  assert.equal(m.latest_release, '26.11.3');
  assert.equal(m.latest_release_date, '2026-11-28');
  assert.equal(m.license, 'MIT');
  assert.deepEqual(m.platforms, ['Web','PWA']);
  assert.deepEqual(Object.keys(m.features), cat.features.map(f=>f.key));
  assert.equal(m.features.offline.value, 'no');
  assert.match(m.features.offline.note, /26\.11\.3.*26\.12\.0-rc\.1.*安全来源/);
  assert.match(en[m.features.offline.note], /cached views.*secure origins.*search and some editing still need a connection/);
  assert.match(m.free_tier_limits, /Markdown、JSON.*附件.*管理员.*不是整个实例的备份/);
  assert.match(en[m.features.mobile.note], /installable PWA.*not counted as official apps/);
});
test('Memos publishes a reviewed English translation for each new Chinese field', () => {
  const strings = o => typeof o==='string' ? [o] : o && typeof o==='object' ? Object.values(o).flatMap(strings) : [];
  for(const text of strings(m).filter(s=>/[\u4e00-\u9fff]/.test(s))) {
    assert.equal(typeof en[text], 'string', text);
    assert.doesNotMatch(en[text], /[\u4e00-\u9fff]/);
  }
});
