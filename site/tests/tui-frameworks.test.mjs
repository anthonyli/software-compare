import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const read = path => JSON.parse(fs.readFileSync(new URL('../../' + path, import.meta.url), 'utf8'));
const category = read('categories/tui-frameworks.json');
const translations = { ...read('site/src/i18n/content-en.json'), ...read('site/src/i18n/public-content-en.json'), ...read('site/src/i18n/tui-frameworks-en.json') };

test('TUI list separates core support from companion packages and backends', () => {
  assert.equal(category.category_slug, 'tui-frameworks');
  assert.match(category.notes, /不是终端模拟器.*命令行参数解析库/);
  const cells = category.features.map(feature => feature.key);
  assert.deepEqual(cells, ['tui_layout', 'tui_widgets', 'tui_input', 'tui_testing', 'tui_web']);
  const expected = [
    ['bubble-tea', ['partial', 'partial', 'yes', 'unknown', 'unknown'], /Go 1\.26/, /v2\.1\.2/],
    ['ratatui', ['yes', 'yes', 'partial', 'yes', 'unknown'], /Rust 1\.88/, /ratatui-v0\.30\.2/],
    ['textual', ['yes', 'yes', 'yes', 'yes', 'partial'], /Python \^3\.9/, /v8\.2\.8/],
    ['terminal-gui', ['yes', 'yes', 'yes', 'yes', 'unknown'], /\.NET 10/, /v2\.6\.0/],
    ['spectre-console', ['yes', 'yes', 'partial', 'yes', 'unknown'], /\.NET 8\.0.*\.NET Standard 2\.0/, /\/0\.57\.2\//],
    ['ink', ['yes', 'partial', 'partial', 'yes', 'no'], /Node\.js 22.*React 19\.3/, /v8\.0\.0/],
    ['tview', ['yes', 'yes', 'yes', 'yes', 'unknown'], /Go 1\.18.*tcell v2\.8\.1/, /v0\.42\.0/],
    ['prompt-toolkit', ['yes', 'yes', 'yes', 'yes', 'unknown'], /Python 3\.10/, /3\.0\.53/, 'BSD-3-Clause'],
    ['urwid', ['yes', 'yes', 'yes', 'yes', 'partial'], /Python 3\.11.*Windows 10/, /\/5\.2\.1\//, 'LGPL-2.1-only'],
  ];
  assert.equal(category.products.length, expected.length + 3);
  for (const [i, [id, statuses, runtime, version, license = 'MIT']] of expected.entries()) {
    const product = category.products[i];
    assert.equal(product.id, id);
    assert.equal(product.open_source, true);
    assert.equal(product.license, license);
    assert.equal(product.github_stars, null);
    assert.equal(product.latest_release, null);
    assert.match(product.free_tier_limits, runtime);
    assert(product.sources.some(source => version.test(source) && /\/(?:LICENSE(?:\.(?:md|txt))?|COPYING)$/i.test(source)));
    assert.deepEqual(Object.keys(product.features), cells);
    assert.deepEqual(cells.map(key => product.features[key].value), statuses);
  }
  const [bubbleTea, ratatui, textual, terminalGui, spectre] = category.products;
  assert.match(bubbleTea.features.tui_widgets.note, /独立 Bubbles/);
  assert.match(ratatui.features.tui_input.note, /后端读取/);
  assert.match(textual.features.tui_web.note, /另启服务/);
  assert.match(terminalGui.features.tui_testing.note, /键鼠输入和捕获绘制缓冲区/);
  assert.match(terminalGui.features.tui_web.note, /未确认浏览器运行/);
  assert.match(spectre.summary, /独立的 Spectre\.Console\.Cli/);
  assert.match(spectre.features.tui_input.note, /方向键.*未确认通用鼠标事件/);
  assert.match(spectre.features.tui_testing.note, /独立 Spectre\.Console\.Testing.*TestConsole/);
});

test('TUI feature labels, notes and product descriptions have English translations', () => {
  const localized = [category.notes, ...category.features.map(feature => feature.label)];
  for (const product of category.products) {
    localized.push(product.summary, product.price_summary, product.free_tier_limits);
    for (const cell of Object.values(product.features)) if (cell.note) localized.push(cell.note);
  }
  for (const key of localized) {
    assert.equal(typeof translations[key], 'string', key);
    assert.doesNotMatch(translations[key], /[\u4e00-\u9fff]/, key);
  }
});

test('Ink keeps keyboard, static rendering and browser support separate', () => {
  const ink = category.products.find(p => p.id === 'ink');
  assert.match(ink.summary, /React.*Yoga.*不替代命令行参数解析器/);
  assert.match(ink.features.tui_widgets.note, /独立组件包/);
  assert.match(ink.features.tui_input.note, /useInput.*鼠标报告/);
  assert.match(ink.features.tui_testing.note, /renderToString.*独立的 ink-testing-library/);
  assert.match(ink.features.tui_web.note, /不是 HTML 页面/);
});

test('tview separates widgets and mouse setup from terminal-free tests', () => {
  const p = category.products.find(product => product.id === 'tview');
  assert.match(p.features.tui_widgets.note, /表单、表格、树、列表/);
  assert.match(p.features.tui_input.note, /鼠标默认关闭.*EnableMouse.*终端支持/);
  assert.match(p.features.tui_testing.note, /Application\.SetScreen.*tcell.*模拟屏幕/);
  assert.equal(p.features.tui_web.value, 'unknown');
});

test('prompt_toolkit distinguishes prompts, layouts and terminal-free input tests', () => {
  const p = category.products.find(product => product.id === 'prompt-toolkit');
  assert.match(p.summary, /历史与补全.*全屏界面.*不负责解析命令行参数/);
  assert.match(p.features.tui_input.note, /鼠标须启用并由终端支持/);
  assert.match(p.features.tui_testing.note, /create_pipe_input.*DummyOutput/);
  assert.equal(p.features.tui_web.value, 'unknown');
});

test('Urwid separates Python and Windows limits, licensing metadata and server-rendered Web display', () => {
  const p = category.products.find(product => product.id === 'urwid');
  assert.match(p.price_summary, /包元数据标为 LGPL-2\.1-only；源码文件头写明 LGPL 2\.1 或更新版本/);
  assert.match(p.free_tier_limits, /Windows 10.*不支持启动子进程的 Terminal 控件/);
  assert.match(p.features.tui_testing.note, /ScriptedScreen.*不需要真实终端/);
  assert.match(p.features.tui_web.note, /服务端渲染结果，不在浏览器内直接运行 Python/);
});

test('Notcurses keeps native terminal support, upstream tests and its license distinct', () => {
  const entries = category.products.filter(p => p.id === 'notcurses');
  assert.equal(entries.length, 1);
  const [p] = entries;
  assert.equal(p.license, 'Apache-2.0');
  assert.equal(p.latest_release, '3.0.18');
  assert.equal(p.latest_release_date, '2026-12-05');
  assert.match(p.price_summary, /Apache-2\.0.*Neofetch.*MIT/);
  assert.match(p.free_tier_limits, /Sixel、Kitty/);
  assert.match(p.features.tui_input.note, /notcurses_mice_enable/);
  assert.equal(p.features.tui_testing.value, 'partial');
  assert.match(p.features.tui_testing.note, /CTest.*未核实/);
  assert.equal(p.features.tui_web.value, 'unknown');
  assert.deepEqual(Object.keys(p.features), category.features.map(f => f.key));
});

test('OpenTUI and Lanterna separate native runtime, distribution licenses and testing',()=>{
 const [ot,la]=['opentui','lanterna'].map(id=>category.products.find(p=>p.id===id));
 assert.deepEqual([ot.license,la.license],['MIT','LGPL-3.0-or-later']);
 assert.equal(ot.latest_release,'0.9.19');
 assert.match(ot.price_summary,/LGPL-2.1-or-later 的 FFmpeg/);
 assert.match(ot.free_tier_limits,/Bun 1.3.14.*Windows ARM64.*Node.js 26.4.*实验 FFI/);
 assert.match(ot.free_tier_limits,/FFmpeg 许可和对应源码说明.*不播放视频/);
 assert.equal(ot.features.tui_testing.value,'yes');
 assert.match(ot.features.tui_testing.note,/createTestRenderer.*模拟键鼠/);
 assert.equal(ot.features.tui_web.value,'unknown');
 assert.equal(la.latest_release,'3.1.5');
 assert.equal(la.latest_release_date,null);
 assert.match(la.free_tier_limits,/Java 8.*Swing\/AWT.*Windows 控制台.*不能把 Swing 窗口等同于原生控制台/);
 assert.match(la.features.tui_testing.note,/DefaultVirtualTerminal.*KeyStroke/);
 assert.equal(la.features.tui_input.value,'partial');
 assert.equal(la.features.tui_web.value,'unknown');
 const src=fs.readFileSync(new URL('../src/lib/display.ts',import.meta.url),'utf8');const leak=src.slice(src.indexOf('const LEAK ='),src.indexOf('export const PRICE_CAVEAT'));const fn=src.slice(src.indexOf('export function cleanPublicText'),src.indexOf('export function parseCurrency')).replace('export function','function').replace('(input: string | null | undefined): string','(input)');const clean=new Function(leak+fn+';return cleanPublicText;')();
 for(const p of [ot,la]){assert.deepEqual(Object.keys(p.features),category.features.map(f=>f.key));for(const t of [p.summary,p.price_summary,p.free_tier_limits,...Object.values(p.features).map(x=>x.note)]){assert.equal(clean(t),t);assert(translations[t],t);}}
});
