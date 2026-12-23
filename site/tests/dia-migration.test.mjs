import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const read = (path) => JSON.parse(fs.readFileSync(new URL(path, import.meta.url), 'utf8'));
const dia = read('../../categories/browsers.json').products.find(({ id }) => id === 'dia');
const english = read('../src/i18n/public-content-en.json');

test('Dia records separate Mac and Windows releases with matching official sources', () => {
  assert.equal(dia.latest_release, 'macOS 1.63.0 / Windows 1.12');
  assert.equal(dia.latest_release_date, '2026-12-22');
  assert.match(english[dia.latest_release_date_note], /December 22, 2026: macOS 1\.63\.0 and Windows 1\.12\./);
  assert.ok(dia.sources.includes('https://www.diabrowser.com/changelog/mac/1-63-0'));
  assert.ok(dia.sources.includes('https://www.diabrowser.com/changelog/windows/1-12'));
});

test('Dia distinguishes the shutdown from still-available local transfer and link export', () => {
  assert.match(dia.summary, /2026-12-22 停止浏览和登录.*先别卸载.*退出登录界面导出标签链接清单（不是书签备份）.*从本机 Arc 导入支持的数据/);
  assert.match(english[dia.summary], /stopped browsing and sign-in on December 22, 2026.*keep it installed.*signed-out screen \(not a bookmark backup\).*local Arc installation/);
  assert.ok(dia.sources.some((url) => url.includes('44413577819159-Arc-Sunset-Frequently-Asked-Questions')));
});

test('Dia keeps data limits explicit and does not promise folder hierarchy', () => {
  const note = dia.features.multi_tab.note;
  assert.match(note, /Space 转成 Dia Profile.*固定标签分组.*核对文件夹层级/);
  assert.match(note, /Easels、Boosts、付款方式与自动填充不迁移.*期限已过.*新 Profile/);
  assert.match(english[note], /pinned tab groups; check the folder hierarchy after import/);
  assert.match(english[note], /Easels, Boosts, payment methods and autofill data do not transfer.*export window has closed.*new Profile/);
});
