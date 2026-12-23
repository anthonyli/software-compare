import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const read = path => fs.readFileSync(new URL('../../' + path, import.meta.url), 'utf8');
const data = JSON.parse(read('categories/terminal-emulators.json'));
const en = {...JSON.parse(read('site/src/i18n/content-en.json')), ...JSON.parse(read('site/src/i18n/public-content-en.json')), ...JSON.parse(read('site/src/i18n/system-terminals-en.json'))};
const features = ['terminal_tabs_splits', 'terminal_fonts_themes', 'terminal_gpu', 'terminal_lua'];

test('terminal emulators compare desktop apps, not libraries, AI agents, or frameworks', () => {
  assert.equal(data.category_slug, 'terminal-emulators');
  assert.match(data.notes, /不是终端界面开发框架或 AI 编程工具/);
  assert.match(data.notes, /不代表跨工具的速度或内存排名/);
  assert.deepEqual(data.features.map(({ key }) => key), features);
  const expected = [
    ['kaku', ['macOS'], 'V0.31.0', '2026-11-27', 'yes'],
    ['ghostty', ['macOS', 'Linux', 'FreeBSD'], '1.4.0', '2026-10-27', 'no'],
    ['wezterm', ['macOS', 'Linux', 'Windows', 'FreeBSD', 'NetBSD'], '20240203-110809-5046fc22', '2024-02-04', 'yes'],
    ['iterm2', ['macOS'], '3.7.9', null, 'no'],
    ['alacritty', ['macOS', 'Linux', 'Windows', 'BSD'], 'v0.17.0', '2026-04-07', 'no'],
    ['kitty', ['macOS', 'Linux'], 'v0.51.1', '2026-11-23', 'no'],
    ['rio-terminal', ['macOS', 'Linux', 'Windows'], 'v0.5.32', '2026-11-15', 'no'],
    ['tabby-terminal', ['Windows', 'macOS', 'Linux'], 'v1.0.238', '2026-10-07', 'no'],
    ['warp-terminal', ['macOS', 'Windows', 'Linux'], 'v0.2026.12.02.08.21', '2026-12-03', 'no'],
    ['windows-terminal', ['Windows'], 'v1.25.3551.0', null, 'no'],
    ['macos-terminal', ['macOS'], null, null, 'no'],
    ['konsole', ['Linux'], '26.12.0', '2026-12-10', 'no'],
  ];
  assert.deepEqual(data.products.map(p => [p.id, p.platforms, p.latest_release, p.latest_release_date, p.features.terminal_lua.value]), expected);
  for (const p of data.products.filter(p => !['windows-terminal', 'macos-terminal', 'konsole'].includes(p.id))) {
    assert.equal(p.license, { iterm2: 'GPL-2.0-or-later', alacritty: 'Apache-2.0', kitty: 'GPL-3.0', 'warp-terminal': 'AGPL-3.0' }[p.id] ?? 'MIT');
    assert.equal(p.open_source, true);
    assert.equal(p.pricing_model, p.id === 'warp-terminal' ? '免费增值' : '免费开源');
    assert(p.sources.some(source => /\/LICENSE(?:-AGPL|-APACHE|\.md)?$/.test(source)));
    assert.deepEqual(Object.keys(p.features), features);
    assert.equal(p.features.terminal_tabs_splits.value, p.id === 'alacritty' ? 'partial' : 'yes');
    assert(features.slice(1, 3).every(key => p.features[key].value === 'yes'));
  }
  const [kaku, ghostty, wezterm] = data.products;
  assert.match(kaku.free_tier_limits, /通用包.*服务费用另计.*依赖运行 Kaku 的 Mac/);
  assert.match(ghostty.free_tier_limits, /FreeBSD 支持 GTK 图形端但不提供项目预编译包.*libghostty 库，不是官方 Ghostty 图形终端/);
  assert.match(wezterm.free_tier_limits, /最新正式版.*另提供 nightly/);
});

test('terminal emulator copy and category wiring are bilingual and distinct from TUI', () => {
  const strings = (v) => typeof v === 'string' ? [v] : v && typeof v === 'object' ? Object.values(v).flatMap(strings) : [];
  for (const s of strings(data).filter(s => /[\u4e00-\u9fff]/.test(s))) {
    assert.equal(typeof en[s], 'string', s);
    assert.doesNotMatch(en[s], /[\u4e00-\u9fff]/, s);
  }
  assert.match(read('site/src/config.ts'), /"cli-frameworks", "tui-frameworks", "terminal-emulators"/);
  assert.match(read('site/src/i18n/labels.ts'), /"terminal-emulators": \{ zh: "终端模拟器", en: "Terminal emulators" \}/);
  assert.match(read('site/public/categories/terminal-emulators.svg'), /viewBox="0 0 480 260"/);
});

test('iTerm2 distinguishes its source license from the combined distribution and Python from Lua',()=>{
 const p=data.products.find(p=>p.id==='iterm2');
 assert.match(p.free_tier_limits,/macOS 13\+.*GPL v2 或更高.*组合发行实际按 GPL v3/);
 assert.match(p.features.terminal_lua.note,/Python API.*不是.*Lua/);
 assert(p.sources.includes('https://github.com/gnachman/iTerm2/blob/v3.7.9/COPYING'));
});

test('Alacritty distinguishes native macOS tabs from split panes and uses the application license', () => {
  const p = data.products.find(p => p.id === 'alacritty');
  assert.match(p.features.terminal_tabs_splits.note, /macOS.*Command\+T.*没有内置分屏.*tmux/);
  assert.match(p.features.terminal_lua.note, /TOML.*不是 Lua/);
  assert(p.sources.includes('https://github.com/alacritty/alacritty/blob/v0.17.0/alacritty/Cargo.toml#L1-L10'));
});

test('Kaku separates SSH image transfer, browser pairing and scrollback from process restoration', () => {
  const kaku=data.products.find(p=>p.id==='kaku');
  assert.match(en[kaku.free_tier_limits], /Browser pairing.*separate from SSH.*supported foreground SSH sessions.*uploads it.*remote host.*remote path/);
  assert.match(en[kaku.features.terminal_tabs_splits.note], /layout and scrollback.*Applying an update stops running tasks.*does not restart those processes/);
  assert(kaku.sources.includes('https://github.com/tw93/Kaku/releases/tag/V0.31.0'));
  assert(kaku.sources.includes('https://github.com/tw93/Kaku/blob/V0.31.0/docs/configuration.md#updates'));
});

test('kitty distinguishes native desktop installations and kitty.conf from Lua', () => {
  const p=data.products.find(x=>x.id==='kitty');
  assert.match(p.free_tier_limits,/macOS 和 Linux 安装包.*不提供原生 Windows/);
  assert.match(p.features.terminal_tabs_splits.note,/同一标签页.*Splits/);
  assert.match(p.features.terminal_gpu.note,/OpenGL.*没有.*性能实测/);
  assert.match(en[p.features.terminal_lua.note],/kitty\.conf.*not Lua/);
  assert.ok(p.sources.includes('https://github.com/kovidgoyal/kitty/releases/tag/v0.51.1'));
});

test('Rio distinguishes platform backends and TOML from a browser edition', () => {
  const p=data.products.find(x=>x.id==='rio-terminal');
  assert.match(p.free_tier_limits,/Windows 安装和便携包.*X11 和 Wayland.*不把 WebGPU.*浏览器版/);
  assert.match(p.features.terminal_gpu.note,/Metal 和 Vulkan.*Windows 构建依赖 wgpu/);
  assert.match(en[p.features.terminal_gpu.note],/Windows builds require wgpu.*requires building with wgpu enabled/);
  assert.match(en[p.features.terminal_lua.note],/config\.toml.*not Lua/);
  assert.ok(p.sources.includes('https://github.com/raphamorim/rio/blob/v0.5.32/frontends/rioterm/Cargo.toml'));
});

test('Tabby distinguishes desktop sessions, rendering options, and YAML from Lua', () => {
  const p=data.products.find(x=>x.id==='tabby-terminal');
  assert.match(p.features.terminal_tabs_splits.note,/嵌套分屏.*SSH 和串口会话/);
  assert.match(p.free_tier_limits,/Windows、macOS 和 Linux 安装包.*不将 WebGL.*浏览器版/);
  assert.match(en[p.features.terminal_gpu.note],/Defaults.*WebGL.*Canvas option/);
  assert.match(en[p.features.terminal_lua.note],/config\.yaml.*not Lua/);
  assert.ok(p.sources.includes('https://github.com/Eugeny/tabby/releases/tag/v1.0.238'));
});

test('Warp distinguishes the free desktop from first-run connectivity and hosted inference', () => {
  const p = data.products.find(x => x.id === 'warp-terminal');
  assert.match(p.free_tier_limits, /AGPL-3.0.*WarpUI.*MIT.*Drive 后端未开源/);
  assert.match(en[p.free_tier_limits], /first launch requires an internet connection.*offline after setup/);
  assert.match(p.price_summary, /核心终端免费.*按用量计费.*账户内显示为准/);
  assert.doesNotMatch(p.price_summary, /150/);
  assert.match(en[p.features.terminal_lua.note], /settings\.toml.*YAML.*not Lua/);
});

test('system terminal entries distinguish native, preview and GPU scope', () => {
  const find = id => data.products.find(p => p.id === id);
  const windows = find('windows-terminal'), mac = find('macos-terminal'), konsole = find('konsole');
  for (const p of [windows,mac,konsole]) {
    assert.deepEqual(Object.keys(p.features),features);
    assert.equal(p.collected_at,'2026-12-24');
    assert.equal(p.verified_at,'2026-12-24');
    assert(p.sources.length >= 4);
    assert.equal(p.features.terminal_fonts_themes.value,'yes');
    assert.equal(p.features.terminal_lua.value,'no');
  }
  assert.equal(windows.open_source,true);
  assert.equal(windows.license,'MIT');
  assert.equal(windows.pricing_model,'免费开源');
  assert.equal(windows.features.terminal_tabs_splits.value,'yes');
  assert.equal(windows.features.terminal_gpu.value,'yes');
  assert.match(windows.features.terminal_gpu.note,/WARP 软件渲染/);
  assert.match(windows.free_tier_limits,/AVX 指令集问题.*1.26 系列为预览版/);
  assert.equal(mac.open_source,false);
  assert.equal(mac.pricing_model,'系统内置');
  assert.equal(mac.features.terminal_tabs_splits.value,'partial');
  assert.match(mac.features.terminal_tabs_splits.note,/独立 shell 分屏未确认/);
  assert.equal(mac.features.terminal_gpu.value,'unknown');
  assert.equal(konsole.open_source,true);
  assert.equal(konsole.license,'GPL-2.0-or-later');
  assert.deepEqual(konsole.platforms,['Linux']);
  assert.equal(konsole.features.terminal_tabs_splits.value,'yes');
  assert.equal(konsole.features.terminal_gpu.value,'unknown');
  assert.match(konsole.free_tier_limits,/nightly 开发测试版，不作为此条稳定平台/);
  assert.match(en[konsole.free_tier_limits],/not counted as stable platforms/);
  assert.match(read('site/src/i18n/index.ts'),/\.\.\.systemTerminalsEn/);
});
