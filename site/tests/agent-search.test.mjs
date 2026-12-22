import assert from 'node:assert/strict';
import { test } from 'node:test';
import { prepareSearchIndex, searchCatalog } from '../src/lib/search.mjs';
import { searchAgentCatalog } from '../worker/agent-search.mjs';

const products = [
  { name: 'Umami', web_analytics_self_hosted: true, category_name: '网站统计', category_name_en: 'Web analytics' },
  { name: 'Matomo', web_analytics_self_hosted: true, category_name: '网站统计', category_name_en: 'Web analytics' },
  { name: 'Cloudflare Web Analytics', summary: '不支持自建', category_name: '网站统计', category_name_en: 'Web analytics' },
  { name: 'Piwik PRO', summary: '评级为部分支持', category_name: '网站统计', category_name_en: 'Web analytics' },
  { name: 'Resend', category_name: '事务邮件', category_name_en: 'Transactional email' },
];
const index = prepareSearchIndex(products);
test('Agent facets use confirmed catalog capabilities and preserve the result limit', () => {
  for (const query of [
    '找几个支持自建的网站统计工具', '有没有可自托管的网站分析软件？', '网站统计 自建',
    'self-hosted web analytics', 'Find some self-hosted web analytics tools.', 'website analytics tools that support self-hosting',
  ]) {
    assert.deepEqual(searchAgentCatalog(index, query, 8).map(x=>x.name), ['Matomo', 'Umami']);
    assert.deepEqual(searchAgentCatalog(index, query, 1).map(x=>x.name), ['Matomo']);
  }
});
test('catalog fallback keeps names, typos, other keywords and extra constraints unchanged', () => {
  for (const query of ['Umami', '网站统计', 'resned', 'zzzwzzzznoresults', '付费且支持自建的网站统计', 'not self-hosted web analytics', 'self-hosted web analytics with heatmaps']) {
    assert.deepEqual(searchAgentCatalog(index, query, 8), searchCatalog(index, query, 8), query);
  }
});

const slicers = prepareSearchIndex([
  {name:'OrcaSlicer',slicer_lan_transfer:true},
  {name:'PrusaSlicer',slicer_lan_transfer:true},
  {name:'UltiMaker Cura',summary:'LAN transfer through supported setups'},
  {name:'Creality Print',summary:'部分机型支持局域网传输'},
  {name:'Unknown slicer'},
  {name:'Unrelated product',summary:'支持局域网传输'},
]);
test('Agent slicer LAN questions use only verified yes ratings', () => {
  for (const query of [
    '找几个支持局域网传输的 3D 打印切片软件',
    '找几个支持局域网传输的3D打印切片软件',
    '有没有支持局域网传输的 3D 打印切片器？',
    'Find 3D print slicers that support LAN transfer.',
    '3D printing slicers with LAN transfer',
  ]) {
    assert.deepEqual(searchAgentCatalog(slicers, query, 8).map(x=>x.name), ['OrcaSlicer','PrusaSlicer'], query);
    assert.deepEqual(searchAgentCatalog(slicers, query, 1).map(x=>x.name), ['OrcaSlicer'], query);
  }
  for (const query of ['OrcaSlicer','不需要局域网传输的 3D 打印切片器','3D print slicers with LAN transfer and Linux','3D print slicers without LAN transfer']) {
    assert.deepEqual(searchAgentCatalog(slicers, query, 8), searchCatalog(slicers, query, 8), query);
  }
});
