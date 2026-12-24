import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {build} from 'esbuild';
const read=p=>JSON.parse(fs.readFileSync(new URL('../../'+p,import.meta.url),'utf8'));
const c=read('categories/terminal-file-managers.json'),en=read('site/src/i18n/terminal-file-managers-en.json');
const [y,l,r,n,s,m]=c.products;
test('terminal file managers preserve dependencies, destructive operation and network boundaries',()=>{
 assert.deepEqual(c.products.map(p=>p.id),['yazi','lf','ranger','nnn','superfile','midnight-commander']);
 for(const p of c.products){assert.equal(p.open_source,true);assert.deepEqual(Object.keys(p.features),c.features.map(f=>f.key));assert(p.sources.length>=4)}
 assert.match(y.free_tier_limits,/已支持内置 SFTP/);assert.equal(y.features.search.value,'partial');
 assert.match(l.free_tier_limits,/本地客户端\/服务端控制接口/);assert.equal(l.features.remote.value,'partial');
 assert.equal(r.latest_release,'1.9.4');assert.match(r.free_tier_limits,/2024-11-04/);assert.match(r.official_url,/ranger\.fm/);
 assert.match(n.free_tier_limits,/远程挂载需要 sshfs\/rclone/);assert.equal(n.features.trash.value,'partial');
 assert.equal(s.name,'superfile');assert.match(s.free_tier_limits,/移动重名会替换文件并合并目录/);assert.match(s.free_tier_limits,/无法在程序内恢复/);
 assert.equal(m.latest_release,'4.8.33');assert.match(m.free_tier_limits,/FTP\/SFTP/);
});
test('terminal file manager data remains bilingual',async()=>{
 const result=await build({entryPoints:[new URL('../src/lib/display.ts',import.meta.url).pathname],bundle:true,platform:'node',format:'esm',write:false});
 const {cleanPublicText,formatPriceDisplay}=await import('data:text/javascript;base64,'+Buffer.from(result.outputFiles[0].text).toString('base64'));
 assert.equal(cleanPublicText(c.notes),c.notes);assert(en[c.notes]);
 for(const p of c.products){for(const x of [p.summary,p.price_summary,p.free_tier_limits,...p.prices.map(x=>x.note),...Object.values(p.features).map(x=>x.note)]){assert.equal(cleanPublicText(x),x);assert(en[x],x);assert.doesNotMatch(en[x],/[\u4e00-\u9fff]/);}assert(en[p.latest_release_date_note]);const display=formatPriceDisplay(p,'en');assert.equal(display.summary,en[p.price_summary]);for(const row of display.rows)assert.doesNotMatch(row.plan+row.note+row.price,/[\u4e00-\u9fff]/);}
});
test('all six exact names searchable and superfile mark sourced',async()=>{
 const {prepareSearchIndex,searchCatalog}=await import('../src/lib/search.mjs');
 const idx=prepareSearchIndex(c.products.map(p=>({...p,category_name:c.category_name_zh,category_name_en:'Terminal file managers',summary_en:en[p.summary]})));
 for(const p of c.products)assert.equal(searchCatalog(idx,p.name)[0]?.id,p.id);
 assert.equal(read('site/src/lib/product-logo-sources.json').superfile,'https://superfile.dev/branding/');
 const logo=fs.readFileSync(new URL('../../site/public/product-logos/superfile.webp',import.meta.url));
 assert.equal(logo.toString('ascii',0,4),'RIFF');assert.equal(logo.toString('ascii',8,12),'WEBP');
 assert.equal(logo.length,1256);
});
