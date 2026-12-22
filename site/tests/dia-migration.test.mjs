import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const read = (path) => JSON.parse(fs.readFileSync(new URL(path, import.meta.url), 'utf8'));
const dia = read('../../categories/browsers.json').products.find(({ id }) => id === 'dia');
const english = read('../src/i18n/public-content-en.json');

test('Dia keeps the two platform versions and Arc import limits distinct', () => {
  assert.equal(dia.latest_release, 'macOS 1.60.0 / Windows 1.9.0');
  assert.equal(dia.latest_release_date, '2026-12-03');
  assert.match(dia.summary, /2026-12-22.*直接导入 Dia.*Markdown 链接清单/);
  assert.match(dia.features.multi_tab.note, /Space 转成 Dia Profile.*嵌套文件夹拆成独立分组/);
  assert.match(dia.features.multi_tab.note, /Easels、Boosts、付款方式与自动填充不迁移.*新 Profile/);
  assert.match(english[dia.summary], /December 22, 2026.*Markdown list of links/);
  assert.match(english[dia.latest_release_date_note], /macOS 1\.60\.0 and Windows 1\.9\.0/);
  assert.match(english[dia.features.multi_tab.note], /payment methods and autofill data do not transfer/);
});
