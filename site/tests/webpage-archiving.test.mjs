import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const read = (path) => fs.readFileSync(new URL('../../' + path, import.meta.url), 'utf8');
const c = JSON.parse(read('categories/webpage-archiving.json'));
const en = {
  ...JSON.parse(read('site/src/i18n/content-en.json')),
  ...JSON.parse(read('site/src/i18n/public-content-en.json')),
};

test('webpage archiving separates raw page packaging from rendered capture and file formats', () => {
  assert.deepEqual(c.products.map(({ id }) => id), ['monolith', 'singlefile', 'webscrapbook']);
  const [m, s] = c.products;
  assert.equal(m.license, 'CC0-1.0');
  assert.equal(m.latest_release, 'v2.12.0');
  assert.equal(m.latest_release_date, '2026-11-02');
  assert.deepEqual(m.platforms, ['Windows', 'macOS', 'Linux']);
  assert.equal(m.features.rendered_capture.value, 'partial');
  assert.match(m.features.rendered_capture.note, /自身不执行 JavaScript.*外部浏览器/);
  assert.match(m.features.mhtml.note, /读取.*MHTML.*输出 MHTML/);
  assert.match(m.features.single_html.note, /存档时不执行网页脚本.*打开时仍可能按浏览器策略运行/);
  assert.match(m.free_tier_limits, /桌面 GUI 与 CLI.*Homebrew.*命令行.*不等于已装 GUI/);
  assert.equal(s.license, 'AGPL-3.0');
  assert.equal(s.latest_release, 'v1.40.0');
  assert.equal(s.latest_release_date, '2026-11-21');
  assert.equal(s.features.rendered_capture.value, 'yes');
  assert.equal(s.features.mhtml.value, 'unknown');
  assert.match(s.features.cli.note, /独立 SingleFile CLI/);
  assert.match(s.features.local_save.note, /本地.*未缓存资源/);
});

test('webpage archiving has bilingual copy, directory grouping, and a cover', () => {
  const strings = (v) => typeof v === 'string' ? [v] : v && typeof v === 'object' ? Object.values(v).flatMap(strings) : [];
  for (const item of strings(c).filter((s) => /[\u4e00-\u9fff]/.test(s))) assert(en[item], item);
  assert.match(read('site/src/config.ts'), /"archivers", "downloaders", "file-sync", "webpage-archiving"/);
  assert.match(read('site/src/i18n/labels.ts'), /"webpage-archiving": \{ zh: "网页离线存档", en: "Offline webpage archiving" \}/);
  assert.match(read('site/public/categories/webpage-archiving.svg'), /viewBox="0 0 480 260"/);
});

test('WebScrapBook separates local capture from archive formats and optional backend', () => {
  const entry = c.products.find(({ id }) => id === 'webscrapbook');
  assert.equal(entry.license, 'MPL-2.0');
  assert.deepEqual(entry.platforms, ['Chrome', 'Firefox', 'Edge', 'Firefox Android']);
  assert.equal(entry.release_source, 'catalog');
  assert.equal(entry.latest_release, '2.27.3');
  assert.equal(entry.latest_release_date, '2026-09-18');
  assert.match(en[entry.latest_release_date_note], /Edge store version is unverified.*On Android, Firefox can capture and edit pages/);
  assert.equal(entry.features.single_html.value, 'yes');
  assert.equal(entry.features.rendered_capture.value, 'yes');
  assert.match(entry.features.rendered_capture.note, /选区.*标注/);
  assert.equal(entry.features.cli.value, 'unknown');
  assert.equal(entry.features.mhtml.value, 'unknown');
  assert.match(entry.features.mhtml.note, /HTZ 和 MAFF.*未列出 MHTML/);
  assert.equal(entry.features.local_save.value, 'yes');
  assert.match(entry.features.local_save.note, /无须配置服务器/);
});

test('single-file archivers distinguish saving content from retaining page scripts', () => {
  const [monolith, singlefile, scrapbook] = c.products;
  assert.match(monolith.features.single_html.note, /存档时不执行网页脚本/);
  for (const p of [singlefile, scrapbook]) {
    assert.equal(p.features.single_html.value, 'yes');
    assert.match(p.features.single_html.note, /默认移除原网页脚本.*交互可能无法使用/);
    assert.match(en[p.features.single_html.note], /removed by default.*may not work/);
  }
  assert(singlefile.sources.includes('https://github.com/gildas-lormeau/SingleFile/blob/v1.40.0/src/core/bg/config.js#L206'));
  assert(scrapbook.sources.includes('https://github.com/danny0838/webscrapbook/blob/2.27.3/src/utils/common.mjs#L74'));
});
