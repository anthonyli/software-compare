import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {prepareSearchIndex,searchCatalog,normalizeSearch,oneEditAway} from '../src/lib/search.mjs';
const items=[
 {name:'Resend',summary:'适合应用通知与验证邮件',summary_en:'Application notifications and verification emails',category_name:'事务邮件',category_name_en:'Transactional email',href:'/resend'},
 {name:'MailerSend',summary:'事务邮件平台',summary_en:'Transactional email platform',href:'/mailersend'},
 {name:'Other',summary:'nothing',search_description:'完整说明可以查询，消息通知',href:'/other'},
 {name:'阿里云',name_en:'Alibaba Cloud',summary:'域名',href:'/alibaba'},
];
const index=prepareSearchIndex(items), names=q=>searchCatalog(index,q).map(i=>i.name);
test('Chinese and English descriptions, full descriptions and mixed tokens',()=>{
 assert.deepEqual(new Set(names('邮件')),new Set(['MailerSend','Resend']));
 assert.deepEqual(names('验证邮件'),['Resend']);assert.deepEqual(names('notifications'),['Resend']);
 assert.deepEqual(names('Resend 邮件'),['Resend']);assert.deepEqual(names('消息通知'),['Other']);assert.deepEqual(names('alibaba'),['阿里云']);
});
test('normalization and bounded Latin typo matching',()=>{
 assert.equal(normalizeSearch(' ＲＥＳＥＮＤ  '),'resend');
 for(const q of ['resen','resned','resendd','resend','ＲＥＳＥＮＤ','verificaton']) assert.equal(names(q)[0],'Resend');
 for(const [a,b] of [['resned','resend'],['email','emial'],['email','emails']])assert.ok(oneEditAway(a,b));
 assert.ok(!oneEditAway('mail','emailxxx'));
});
test('no broad Chinese/short typos; AND semantics, bounded results',()=>{
 for(const q of ['', '  ', 'xyz-no-match-987', '邮仵','消息不存在','邮件 banana','API typo','x'.repeat(201)])assert.deepEqual(names(q),[]);
 assert.equal(searchCatalog(prepareSearchIndex(Array.from({length:30},(_,i)=>({name:`Mail ${i}`,summary:'邮件'}))),'邮件').length,12);
 assert.deepEqual(names('邮件'),names('邮件 邮件'));
});
test('exact name precedes description or fuzzy matches',()=>{assert.equal(searchCatalog(prepareSearchIndex([{name:'Alpha',summary:'resend'},...items]),'resend')[0].name,'Resend');});
test('real mail catalog descriptions contain requested keywords',()=>{
 const c=JSON.parse(readFileSync(new URL('../../categories/transactional-email.json',import.meta.url)));
 const real=prepareSearchIndex(c.products.map(p=>({...p,category_name:c.category_name_zh})));
 assert.deepEqual(new Set(searchCatalog(real,'邮件').map(p=>p.id)),new Set(['resend','mailersend','brevo','smtp2go','postmark','amazon-ses','sendgrid','mailgun','mailtrap-live-sending']));
 assert.equal(searchCatalog(real,'验证邮件')[0].id,'resend');
});

test('scrolling capture task aliases match confirmed capability rather than descriptions', () => {
 const real = prepareSearchIndex([
  {name:'Flameshot',summary:'不支持滚动长截图 / does not support scrolling screenshots'},
  {name:'Greenshot',summary:'scrolling capture only in IE'},
  {name:'PixPin',summary:'长截图',scrolling_capture:true},
  {name:'Shottr',summary:'滚动截图',scrolling_capture:true},
  ...items,
 ]);
 for (const query of ['长截图','滚动截图','滚动长截图',' SCROLLING SCREENSHOT ','scrolling screenshots','scrolling capture']) {
  assert.deepEqual(searchCatalog(real,query).map(p=>p.name),['PixPin','Shottr']);
 }
 assert.deepEqual(searchCatalog(real,'滚动长截图',1).map(p=>p.name),['PixPin']);
 assert.deepEqual(searchCatalog(real,'Flameshot').map(p=>p.name),['Flameshot']);
 assert.deepEqual(searchCatalog(real,'邮件').map(p=>p.name),names('邮件'));
});

test('exact product short names and separator variants precede partial matches', () => {
 const products = [
  { name: 'Visual Studio Code', id: 'vscode' },
  { name: 'VSCodium', summary: 'A VS Code alternative with a vscode-compatible extension' },
  { name: 'OBS Studio', id: 'obs-studio' },
  { name: 'OBS Studio Helper' },
  { name: 'gpx.studio', id: 'gpx-studio' },
  { name: 'JetBrains Rider', id: 'jetbrains-rider' },
  { name: 'App Pro+' },
 ];
 const real = prepareSearchIndex(products);
 for (const [q, expected] of [
  ['VS Code', 'Visual Studio Code'], ['vscode', 'Visual Studio Code'], ['visualstudiocode', 'Visual Studio Code'],
  ['obsstudio', 'OBS Studio'], ['obs studio', 'OBS Studio'], ['gpxstudio', 'gpx.studio'], ['jetbrainsrider', 'JetBrains Rider'],
 ]) assert.equal(searchCatalog(real,q)[0]?.name,expected,q);
 assert.equal(searchCatalog(real,'apppro').length,0);
 assert.equal(searchCatalog(real,'riderstudio').length,0);
});

test('explicit inclusion questions fall back to one exact product without guessing', () => {
  const index = prepareSearchIndex([
    { id: 'orca', name: 'Orca' }, { id: 'orcaslicer', name: 'OrcaSlicer' },
    { id: 'umami', name: 'Umami' }, { id: 'tailscale', name: 'Tailscale' },
    { id: 'other-orca', name: 'Orca' },
  ]);
  const unique = index.slice(0, -1);
  const find = (query, rows = unique) => searchCatalog(rows, query).map(({ id }) => id);
  assert.deepEqual(find('Tailscale 这个有收录吗'), ['tailscale']);
  assert.deepEqual(find('Orca 有收录？'), ['orca']);
  assert.deepEqual(find('这个 umami 收录了不'), ['umami']);
  assert.deepEqual(find('orcaslicer 有没有收录'), ['orcaslicer']);
  assert.deepEqual(find('Orca 有收录？', index), []);
  assert.deepEqual(find('Orc 有收录？'), []);
  assert.deepEqual(find('请介绍 Tailscale'), []);
  assert.deepEqual(find('Is Tailscale listed?'), ['tailscale']);
  assert.deepEqual(find('Is Orca in the catalog?'), ['orca']);
  assert.deepEqual(find('Does this site list orcaslicer?'), ['orcaslicer']);
  assert.deepEqual(find('Is Umami included in the catalog?'), ['umami']);
  assert.deepEqual(find('Does the catalog include Orca?', index), []);
  assert.deepEqual(find('Is Orc listed?'), []);
  assert.deepEqual(find('Is Tailscale not listed?'), []);
  assert.deepEqual(find('Is Tailscale listed for Android?'), []);
  assert.deepEqual(find('Does the catalog include Orca and Umami?'), []);
  assert.equal(find('Orca')[0], 'orca');
  assert.deepEqual(searchCatalog(unique, 'Tailscale 这个有收录吗', 0), []);
});

test('Chinese inclusion questions can put the exact product name after the verb', () => {
  const wise = { id: 'wise', name: 'Wise' };
  const index = prepareSearchIndex([wise, { id: 'payoneer', name: 'Payoneer' }, { id: 'wise-helper', name: 'Wise Helper' }]);
  for (const query of ['有收录Wise吗？', '这个有收录 Ｗｉｓｅ 嘛？', '有收录wise么', 'Wise 有收录吗？']) {
    assert.deepEqual(searchCatalog(index, query), [wise], query);
  }
  for (const query of ['有收录Wis吗？', '没有收录Wise吗？', '有收录Wise和Payoneer吗？', '有收录Wise国内版吗？']) {
    assert.deepEqual(searchCatalog(index, query), [], query);
  }
  assert.deepEqual(searchCatalog(prepareSearchIndex([wise, { name: 'Wise', id: 'other-wise' }]), '有收录Wise吗？'), []);
  assert.deepEqual(searchCatalog(index, '有收录Wise吗？', 0), []);
});

test('name-first Chinese inclusion questions accept the spoken particle 嘛', () => {
  const wise = { id: 'wise', name: 'Wise' };
  const index = prepareSearchIndex([wise, { id: 'payoneer', name: 'Payoneer' }, { id: 'wise-helper', name: 'Wise Helper' }]);
  for (const query of ['Wise 有收录嘛？', '这个 Wise 收录了嘛？', 'Wise 这个有收录嘛']) {
    assert.deepEqual(searchCatalog(index, query), [wise], query);
  }
  for (const query of ['Wis 有收录嘛？', 'Wise 没有收录嘛？', 'Wise 和 Payoneer 有收录嘛？', 'Wise 国内版收录了嘛？']) {
    assert.deepEqual(searchCatalog(index, query), [], query);
  }
  assert.deepEqual(searchCatalog(prepareSearchIndex([wise, { name: 'Wise', id: 'other-wise' }]), 'Wise 有收录嘛？'), []);
  assert.deepEqual(searchCatalog(index, 'Wise 有收录嘛？', 0), []);
});

test('explicit inclusion questions accept cross-listed rows for one normalized product ID only', () => {
  const first = { id: 'windirstat', name: 'WinDirStat', href: '/p/disk-space-analyzers/windirstat/' };
  const second = { id: 'ＷＩＮＤＩＲＳＴＡＴ', name: 'WinDirStat', href: '/p/cleaners/windirstat/' };
  const rows = [first, second];
  const exact = prepareSearchIndex(rows);
  const queries = ['WinDirStat 有收录嘛？', '有收录 WinDirStat 吗？', 'Is WinDirStat listed?', 'Does the catalog include WinDirStat?'];
  for (const q of queries) {
    assert.deepEqual(searchCatalog(exact, q), rows, q);
    assert.deepEqual(searchCatalog(exact, q, 1), [first], q);
    assert.deepEqual(searchCatalog(exact, q, 0), [], q);
    assert.deepEqual(searchCatalog(prepareSearchIndex([...rows, {name:'WinDirStat', id:'different-id'}]), q), [], q);
    assert.deepEqual(searchCatalog(prepareSearchIndex([...rows, {name:'WinDirStat'}]), q), [], q);
    assert.deepEqual(searchCatalog(prepareSearchIndex([{name:'WinDirStat'}, {name:'WinDirStat'}]), q), [], q);
  }
  assert.deepEqual(searchCatalog(exact, 'Windirsta 有收录嘛？'), []);
  assert.deepEqual(searchCatalog(exact, 'Is WinDirStat listed for Linux?'), []);
  assert.deepEqual(searchCatalog(exact, 'WinDirStat'), rows);
});
