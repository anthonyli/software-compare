import {test} from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
const read=p=>JSON.parse(fs.readFileSync(new URL('../../'+p,import.meta.url),'utf8'));const c=read('categories/cli-frameworks.json'),en={...read('site/src/i18n/content-en.json'),...read('site/src/i18n/public-content-en.json'),...read('site/src/i18n/cli-frameworks-en.json')};
test('CLI frameworks retain licenses and core versus add-on boundaries',()=>{
 assert.deepEqual(c.products.map(p=>p.id),['cobra','clap','commander','click','typer','oclif','swift-argument-parser','picocli','system-commandline','cyclopts','spectre-console-cli','urfave-cli','clikt','argparse','yargs','rust-argh','go-kong','ruby-thor','cli11','python-fire','cxxopts']);
 assert.deepEqual(c.products.map(p=>p.license),['Apache-2.0','MIT OR Apache-2.0','MIT','BSD-3-Clause','MIT','MIT','Apache-2.0 WITH Swift-exception','Apache-2.0','MIT','Apache-2.0','MIT','MIT','Apache-2.0','PSF-2.0','MIT','BSD-3-Clause','MIT','MIT','BSD-3-Clause','Apache-2.0','MIT']);
 assert.deepEqual(c.products.map(p=>p.features.shell_completion.value),['yes','partial','unknown','yes','yes','partial','yes','yes','yes','yes','unknown','yes','yes','partial','yes','partial','partial','unknown','no','yes','no']);
 assert.deepEqual(c.products.map(p=>p.features.interactive_prompts.value),['unknown','unknown','unknown','yes','yes','partial','unknown','partial','unknown','partial','partial','unknown','yes','no','no','no','no','yes','unknown','unknown','no']);
 assert.match(c.products[5].features.interactive_prompts.note,/Inquirer/);
 assert.match(c.products[3].free_tier_limits,/python script.py/);assert.match(c.notes,/不是 AI/);
 for(const p of c.products){assert.equal(p.open_source,true);assert.deepEqual(Object.keys(p.features),c.features.map(f=>f.key));assert(p.sources.length>=2);for(const k of ['github_stars','latest_release','latest_release_date','maintenance_status'])assert.equal(p[k],null);}
});
test('CLI framework Chinese strings have English translations',()=>{const strings=v=>typeof v==='string'?[v]:v&&typeof v==='object'?Object.values(v).flatMap(strings):[];for(const s of strings(c).filter(s=>/[\u4e00-\u9fff]/.test(s)))assert(en[s],s);});

test('clap distinguishes generated static scripts from opt-in dynamic candidates in both languages',()=>{
 const clap=c.products.find(p=>p.id==='clap');
 const {value,note}=clap.features.shell_completion;
 assert.equal(value,'partial');
 assert.match(note,/独立的 clap_complete 4\.6\.11.*编译时或运行时.*静态 Shell 补全脚本/);
 assert.match(note,/运行时生成静态脚本不等于动态计算补全候选/);
 assert.match(note,/动态补全需显式启用默认关闭的不稳定功能 unstable-dynamic/);
 assert.match(en[note],/separate clap_complete 4\.6\.11 crate generates static shell completion scripts at build time or runtime/);
 assert.match(en[note],/not the same as computing completion candidates dynamically/);
 assert.match(en[note],/explicitly enabling the unstable unstable-dynamic feature, which is off by default/);
 assert(clap.sources.includes('https://docs.rs/clap_complete/4.6.11/clap_complete/'));
 assert(clap.sources.includes('https://github.com/clap-rs/clap/blob/clap_complete-v4.6.11/clap_complete/Cargo.toml'));
});

test('Swift Argument Parser distinguishes its toolchain, native completion and prompting',()=>{
 const p=c.products.find(p=>p.id==='swift-argument-parser');
 assert.match(p.free_tier_limits,/1\.8\.2 需要 Swift 6/);
 assert.match(p.features.shell_completion.note,/Bash、Zsh、Fish.*安装或加载/);
 assert.equal(p.features.interactive_prompts.value,'unknown');
 assert(p.sources.some(url=>url.endsWith('/1.8.2/Package.swift')));
});

test('picocli implements terminal value prompts, not a full TUI',()=>{
 const p=c.products.find(p=>p.id==='picocli');
 assert.equal(p.license,'Apache-2.0');
 assert.match(p.features.shell_completion.note,/Bash 和 Zsh.*需要安装或加载/);
 assert.equal(p.features.interactive_prompts.value,'partial');
 assert.match(p.features.interactive_prompts.note,/提示输入选项或位置参数的值.*不是多步表单/);
 assert.match(en[p.features.interactive_prompts.note],/not a multi-step form/);
});

test('System.CommandLine documents shell setup separately from prompts',()=>{
 const p=c.products.find(p=>p.id==='system-commandline');
 assert.match(p.free_tier_limits,/3\.0\.0.*\.NET 10\.0.*\.NET Standard 2\.0/);
 assert.match(p.features.shell_completion.note,/Bash、Zsh 和 PowerShell.*dotnet-suggest.*注册可执行文件/);
 assert.match(en[p.features.shell_completion.note],/Bash, Zsh and PowerShell.*dotnet-suggest.*executable registration/);
 assert.equal(p.features.interactive_prompts.value,'unknown');
 assert.match(en[p.features.interactive_prompts.note],/Argument validation is not interactive input/);
});

test('Cyclopts distinguishes static completion, runtime callbacks and the command shell',()=>{
 const p=c.products.find(p=>p.id==='cyclopts');
 assert.match(p.free_tier_limits,/5\.5\.3.*Python 3\.11/);
 assert.match(p.features.shell_completion.note,/Bash、Zsh、Fish 和 PowerShell.*静态.*运行时.*PATH/);
 assert.match(p.features.interactive_prompts.note,/interactive_shell.*不是交互表单/);
 assert.match(en[p.features.interactive_prompts.note],/interactive_shell.*not an interactive form/);
});

test('Spectre.Console.Cli separates OpenCLI metadata and renderer prompts from parsing',()=>{
 const p=c.products.find(p=>p.id==='spectre-console-cli');
 assert.match(p.free_tier_limits,/0\.57\.2.*\.NET 8\.0.*\.NET Standard 2\.0/);
 assert.match(p.features.shell_completion.note,/OpenCLI.*不等于.*补全脚本/);
 assert.match(p.features.interactive_prompts.note,/依赖 Spectre\.Console.*不属于命令解析包/);
 assert.match(en[p.features.shell_completion.note],/OpenCLI.*not equivalent.*shell completion scripts/);
});


test('urfave/cli v3 distinguishes core flag sources, extensions and shell completion',()=>{
 const p=c.products.find(p=>p.id==='urfave-cli');
 assert.equal(p.license,'MIT');
 assert.match(p.free_tier_limits,/Go 1\.22.*cli-altsrc/);
 assert.equal(p.features.interactive_prompts.value,'unknown');
 assert.match(p.features.shell_completion.note,/用户还需加载对应的脚本/);
 assert.ok(p.sources.includes('https://github.com/urfave/cli/blob/v3.14.0/go.mod'));
});


test('Clikt documents standard-package prompts and Fish limitations',()=>{
 const p=c.products.find(p=>p.id==='clikt');
 assert.equal(p.license,'Apache-2.0');
 assert.equal(p.features.interactive_prompts.value,'yes');
 assert.match(p.free_tier_limits,/clikt-core 是独立模块/);
 assert.match(en[p.features.shell_completion.note],/Fish lacks some advanced completion features/);
});

test('argparse separates Python stdlib parsing from optional completion and application prompts',()=>{
 const p=c.products.find(p=>p.id==='argparse');
 assert.equal(p.license,'PSF-2.0');
 assert.equal(p.features.shell_completion.value,'partial');
 assert.equal(p.features.interactive_prompts.value,'no');
 assert.match(p.features.shell_completion.note,/另行接入 argcomplete.*不是 Shell 补全/);
 assert.match(en[p.features.shell_completion.note],/Typo suggestions.*not shell completion/);
 assert.match(en[p.free_tier_limits],/does not parse TOML/);
 assert.equal(p.github_url,undefined);
});

test('yargs records the Node range, Fish completion, and lack of built-in prompts separately', () => {
  const p = c.products.find(({ id }) => id === 'yargs');
  assert.equal(p.license, 'MIT');
  assert.ok(p.sources.includes('https://github.com/yargs/yargs/releases/tag/v18.2.0'));
  assert.match(en[p.free_tier_limits], /ESM-first.*excludes Node.js 21/);
  assert.equal(p.features.subcommands.value, 'yes');
  assert.equal(p.features.shell_completion.value, 'yes');
  assert.match(en[p.features.shell_completion.note], /Bash and Zsh.*18.2 adds Fish/);
  assert.equal(p.features.interactive_prompts.value, 'no');
});

test('Rust argh keeps core parsing apart from separate completion and prompts', () => {
  const p = c.products.find(({ id }) => id === 'rust-argh');
  assert.equal(p.license, 'BSD-3-Clause');
  assert.match(p.free_tier_limits, /0\.1\.19.*Ubuntu/);
  assert.equal(p.features.argument_parsing.value, 'yes');
  assert.equal(p.features.subcommands.value, 'yes');
  assert.equal(p.features.automatic_help.value, 'yes');
  assert.equal(p.features.shell_completion.value, 'partial');
  assert.match(en[p.features.shell_completion.note], /Bash, Zsh, Fish, and Nushell.*separate argh_complete/);
  assert.equal(p.features.interactive_prompts.value, 'no');
});

test('Kong keeps JSON resolvers, external completion and interactive prompts separate',()=>{
 const p=c.products.find(x=>x.id==='go-kong');
 assert.match(p.summary,/与同名 Kong API 网关无关/);
 assert.match(p.free_tier_limits,/v1\.17\.0.*Go 1\.20.*JSON 配置/);
 assert.match(p.features.shell_completion.note,/核心未内置.*第三方 kong-completion/);
 assert.equal(p.features.interactive_prompts.value,'no');
});

test('Ruby Thor documents built-in terminal prompts without claiming shell completion',()=>{
 const p=c.products.find(x=>x.id==='ruby-thor');
 assert.equal(p.license,'MIT');
 assert.match(p.free_tier_limits,/1\.5\.0.*Ruby 2\.6\.0/);
 assert.equal(p.features.shell_completion.value,'unknown');
 assert.equal(p.features.interactive_prompts.value,'yes');
 assert.match(en[p.features.interactive_prompts.note],/Built-in ask, yes\? and no\?.*not a full-screen interface/);
 assert(p.sources.includes('https://rubygems.org/gems/thor/versions/1.5.0'));
});

test('CLI11 separates C++11 headers, the optional C++20 module, and shell completion', () => {
 const p = c.products.find(p => p.id === 'cli11');
 assert.match(p.free_tier_limits, /C\+\+11.*C\+\+20.*CMake 3\.28/);
 assert.match(en[p.free_tier_limits], /not a requirement of the default mode/);
 assert.equal(p.features.shell_completion.value, 'no');
 assert.match(en[p.features.shell_completion.note], /prefix matching is not a completion script/);
 assert.equal(p.features.interactive_prompts.value, 'unknown');
});

test('Python Fire distinguishes shell completion from REPL mode and interactive prompts', () => {
  const c = read('categories/cli-frameworks.json');
  const en = read('site/src/i18n/cli-frameworks-en.json');
  const list = c.products.filter(p => p.id === 'python-fire');
  assert.equal(list.length, 1);
  const [p] = list;
  assert.equal(p.license, 'Apache-2.0');
  assert.deepEqual(Object.values(p.features).map(f => f.value), ['yes', 'yes', 'yes', 'yes', 'unknown']);
  assert.match(en[p.features.shell_completion.note], /Bash and Fish/);
  assert.match(en[p.features.interactive_prompts.note], /Python REPL.*confirmation prompts were not verified/);
  for (const phrase of [p.summary, p.price_summary, p.free_tier_limits, ...Object.values(p.features).map(f => f.note)]) assert(en[phrase], phrase);
});


test('cxxopts separates help generation from help flags and command dispatch', () => {
  const p = c.products.find(x => x.id === 'cxxopts');
  assert.deepEqual(Object.values(p.features).map(f => f.value), ['yes','no','yes','no','no']);
  assert.match(p.free_tier_limits, /v3\.3\.1.*C\+\+11.*MSVC 2013/);
  assert.match(en[p.features.automatic_help.note], /must register and handle -h or --help/);
  assert.match(en[p.features.subcommands.note], /No built-in command tree/);
});
