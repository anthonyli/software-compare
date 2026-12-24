import {test} from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
const cat=JSON.parse(fs.readFileSync(new URL('../../categories/presentation-tools.json',import.meta.url)));const en=JSON.parse(fs.readFileSync(new URL('../src/i18n/content-en.json',import.meta.url)));
test('source presentations do not imply editable PPTX compatibility',()=>{for(const id of ['reveal-js','marp-cli']){const p=cat.products.find(p=>p.id===id);assert(p);assert.equal(p.license,'MIT');assert.equal(p.features.slide_editing.value,'partial');for(const s of [p.summary,p.price_summary,p.free_tier_limits,p.pricing_model,...Object.values(p.features).map(f=>f.note||'')])if(/[\u4e00-\u9fff]/.test(s))assert(en[s]);}assert.equal(cat.products.find(p=>p.id==='reveal-js').features.office_files.value,'unknown');assert.equal(cat.products.find(p=>p.id==='marp-cli').features.office_files.value,'partial');assert.match(cat.products.find(p=>p.id==='marp-cli').free_tier_limits,/LibreOffice/);});
test('Open Artifacts and Slidev distinguish independent playback from editable authoring',()=>{
 const translations=JSON.parse(fs.readFileSync(new URL('../src/i18n/source-presentation-additions-en.json',import.meta.url)));
 const [oa,sv]=['open-artifacts','slidev'].map(id=>cat.products.find(p=>p.id===id));
 assert(oa&&sv);assert.equal(oa.license,'Apache-2.0');assert.equal(sv.license,'MIT');
 assert.equal(oa.features.slide_editing.value,'yes');assert.equal(sv.features.slide_editing.value,'partial');assert.equal(oa.features.office_files.value,'partial');assert.equal(sv.features.office_files.value,'partial');
 assert.match(oa.free_tier_limits,/独立 HTML 是交互播放器，不内置可视化编辑与保存.*保留原项目或按需导出可编辑 PPTX/);assert.match(oa.free_tier_limits,/缩小图片.*200 MiB.*在线链接或占位.*受影响的幻灯片.*不保证所有素材离线可用/);assert.match(translations[oa.free_tier_limits],/interactive player without built-in visual editing and saving.*source project.*editable PPTX.*200 MiB.*online links or placeholders.*Not all media is guaranteed offline/);assert(oa.sources.some(s=>s.includes("v0.35.0/packages/slides-editor/src/services/export/html.ts")));assert.match(oa.free_tier_limits,/尚未签名/);assert.match(oa.features.office_files.note,/不保证无损往返/);
 assert.match(sv.free_tier_limits,/普通 PPTX 每页为图片.*整页回退.*字体只引用不嵌入/);assert.match(sv.free_tier_limits,/不代表导出文件本身是可视化编辑器/);
 const src=fs.readFileSync(new URL('../src/lib/display.ts',import.meta.url),'utf8');const leak=src.slice(src.indexOf('const LEAK ='),src.indexOf('export const PRICE_CAVEAT'));const fn=src.slice(src.indexOf('export function cleanPublicText'),src.indexOf('export function parseCurrency')).replace('export function','function').replace('(input: string | null | undefined): string','(input)');const clean=new Function(leak+fn+';return cleanPublicText;')();
 for(const p of [oa,sv]){
  assert.deepEqual(Object.keys(p.features),cat.features.map(f=>f.key));assert(p.sources.length>=5);assert.equal(p.verified_at,'2026-12-24');
  for(const raw of [p.summary,p.price_summary,p.free_tier_limits,p.pricing_model,...Object.values(p.features).map(f=>f.note)]){assert.equal(clean(raw),raw);assert(translations[raw],raw);assert.doesNotMatch(translations[raw],/[\u4e00-\u9fff]/);}
 }
});
