import assert from 'node:assert/strict';
import {test} from 'node:test';
import {readFileSync} from 'node:fs';
const read=path=>JSON.parse(readFileSync(new URL('../../'+path,import.meta.url),'utf8'));
const expected={
  'mac-window-layouts':{free:['rectangle','amethyst','loop','aerospace','yabai'],paid:['magnet','moom']},
  'mac-display-controls':{free:['monitorcontrol'],paid:['betterdisplay','lunar','brightintosh']},
  'mac-keep-awake':{free:['keepingyouawake','amphetamine'],paid:['lungo']},
  'hardware-system-monitors':{free:['libre-hardware-monitor','btop','glances-monitor','mission-center','mac-stats'],paid:['hwinfo','hwmonitor','istat-menus','system-stats-cloud']},
  'menu-bar-calendars':{free:['itsycal','meetingbar'],paid:['top-calendar','dato','calendar-366']},
  'input-source-switchers':{free:['input-source-pro','lockime'],paid:[]},
};
test('six system efficiency comparisons use the canonical free model for verified free tools',()=>{
  for(const [category,{free,paid}] of Object.entries(expected)){
    const byId=Object.fromEntries(read('categories/'+category+'.json').products.map(p=>[p.id,p]));
    for(const id of free){
      assert.equal(byId[id].pricing_model,'完全免费',id);
      assert.ok(byId[id].sources.length>0,id);
    }
    for(const id of paid)assert.notEqual(byId[id].pricing_model,'完全免费',id);
  }
  const window=read('categories/mac-window-layouts.json').products;
  assert.match(window.find(p=>p.id==='rectangle').price_summary,/Rectangle Pro 是另一个付费应用/);
  assert.match(window.find(p=>p.id==='aerospace').free_tier_limits,/Beta/);
  const monitor=read('categories/hardware-system-monitors.json').products;
  assert.match(monitor.find(p=>p.id==='mac-stats').price_summary,/独立免费增值 SaaS/);
  assert.match(read('categories/menu-bar-calendars.json').products.find(p=>p.id==='meetingbar').price_summary,/支持开发者.*不是.*必付费用/);
  const holder=read('categories/input-source-switchers.json').products.find(p=>p.id==='keyboardholder');
  assert.equal(holder.pricing_model,'免费');assert.equal(holder.open_source,false);
});

test('CLI and TUI libraries and verified free terminal applications have canonical pricing without including paid services or OS bundles',()=>{
  const cases={
    'cli-frameworks': ['cobra','clap','commander','click','typer','oclif','swift-argument-parser','picocli','system-commandline','cyclopts','spectre-console-cli','urfave-cli','clikt','argparse','yargs','rust-argh','go-kong','ruby-thor','cli11','python-fire','cxxopts'],
    'tui-frameworks': ['bubble-tea','ratatui','textual','terminal-gui','spectre-console','ink','tview','prompt-toolkit','urwid','notcurses','opentui','lanterna'],
    'terminal-emulators': ['kaku','ghostty','wezterm','iterm2','alacritty','kitty','rio-terminal','tabby-terminal','windows-terminal','konsole'],
  };
  for(const [category,ids] of Object.entries(cases)){
    const all=read('categories/'+category+'.json').products;
    const byId=Object.fromEntries(all.map(p=>[p.id,p]));
    assert.deepEqual(all.filter(p=>p.pricing_model==='完全免费').map(p=>p.id).sort(),[...ids].sort());
    for(const id of ids){
      assert.equal(byId[id].open_source,true,id);
      assert.ok(byId[id].sources.length>0,id);
      assert.equal(byId[id].prices.length,0,id);
    }
  }
  const byId=Object.fromEntries(read('categories/terminal-emulators.json').products.map(p=>[p.id,p]));
  assert.equal(byId['warp-terminal'].pricing_model,'免费增值');
  assert.equal(byId['macos-terminal'].pricing_model,'系统内置');
  assert.match(byId.kaku.free_tier_limits,/服务费用另计/);
  const tui=Object.fromEntries(read('categories/tui-frameworks.json').products.map(p=>[p.id,p]));
  assert.match(tui.textual.free_tier_limits,/托管成本另计/);
  assert.match(tui.opentui.free_tier_limits,/FFmpeg 许可/);
});
