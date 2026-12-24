import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {build} from 'esbuild';
const read=p=>JSON.parse(fs.readFileSync(new URL('../../'+p,import.meta.url),'utf8'));
const c=read('categories/mcp-testing-tools.json'),[a,b,m]=c.products;
const en=read('site/src/i18n/mcp-testing-tools-en.json');
test('MCP clients separate protocol and model testing, with exact license scopes',()=>{
 assert.deepEqual(c.products.map(p=>p.id),['mcp-inspector','mcpjam','philschmid-mcp-cli']);
 assert.match(c.notes,/测试调用有可能修改真实系统/);
 for(const p of c.products){assert.equal(p.verified_at,'2026-12-24');assert.deepEqual(Object.keys(p.features),c.features.map(x=>x.key));assert(p.sources.length>=4);}
 assert.equal(a.latest_release,'2.20.0');assert.match(a.license,/Apache-2.0 与 MIT.*CC-BY-4.0/);
 assert.equal(a.open_source,true);assert.match(a.free_tier_limits,/22\.23\.4.*24\.22\.1.*26\.12\.1/);
 assert.match(a.free_tier_limits,/未加密的本地秘密文件/);
 assert.equal(a.features.model_eval.value,'no');assert.equal(a.features.mcp_apps_ui.value,'yes');
 assert.equal(b.latest_release,'v3.34.2');assert.equal(b.open_source,false);assert.equal(b.source_availability,'partial');assert.match(b.license,/EE 商业许可/);assert.match(b.free_tier_limits,/生产需有效 EE 订阅/);
 assert(b.sources.some(x=>x.endsWith('/mcpjam-inspector/server/evals/LICENSE')));
 assert.deepEqual(b.prices.map(x=>[x.price,x.period]),[['免费',null],['288','year'],['2388','year'],['未知',null]]);
 assert.match(b.free_tier_limits,/200 credits 按天、500 eval iterations 为一次性/);
 assert.match(b.free_tier_limits,/自备模型 Key 不免除所有平台费用/);
 assert.equal(b.features.model_eval.value,'partial');
 assert.deepEqual(m.platforms,['macOS','Linux']);assert.equal(m.maintenance_status,'未知');
 assert.equal(m.license,'MIT');assert.equal(m.features.oauth_debug.value,'unknown');assert.equal(m.features.resource_prompt.value,'unknown');assert.equal(m.features.mcp_apps_ui.value,'no');
 assert.match(m.free_tier_limits,/Windows 和 Linux ARM 官方包未确认/);
});
test('MCP clients render bilingual prices, license and feature limitations without internal text',async()=>{
 const result=await build({entryPoints:[new URL('../src/lib/display.ts',import.meta.url).pathname],bundle:true,platform:'node',format:'esm',write:false});
 const {cleanPublicText,formatPriceDisplay}=await import('data:text/javascript;base64,'+Buffer.from(result.outputFiles[0].text).toString('base64'));
 assert.equal(cleanPublicText(c.notes),c.notes);assert(en[c.notes]);
 for(const p of c.products){
  for(const s of [p.summary,p.price_summary,p.free_tier_limits,...p.prices.map(x=>x.note),...Object.values(p.features).map(x=>x.note)]){
   assert.equal(cleanPublicText(s),s);assert(en[s],s);assert.doesNotMatch(en[s],/[\u4e00-\u9fff]/);
  }
  const d=formatPriceDisplay(p,'en');assert.equal(d.summary,en[p.price_summary]);for(const r of d.rows)assert.doesNotMatch(r.plan+r.note,/[\u4e00-\u9fff]/);
 }
});
test('exact tool names and Chinese/English category searches',async()=>{
 const {prepareSearchIndex,searchCatalog}=await import('../src/lib/search.mjs');const idx=prepareSearchIndex(c.products.map(p=>({...p,category_name:c.category_name_zh,category_name_en:'MCP debugging and testing tools',summary_en:en[p.summary]})));
 for(const [q,id] of [['MCP Inspector','mcp-inspector'],['MCPJam','mcpjam'],['mcp-cli','philschmid-mcp-cli']])assert.equal(searchCatalog(idx,q)[0].id,id);
 for(const q of ['MCP 调试与测试工具','MCP debugging and testing tools'])assert.deepEqual(searchCatalog(idx,q).map(p=>p.id).sort(),['mcp-inspector','mcpjam','philschmid-mcp-cli']);
});
