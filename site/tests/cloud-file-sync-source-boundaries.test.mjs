import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createHash} from 'node:crypto';
const read=p=>JSON.parse(fs.readFileSync(new URL('../../'+p,import.meta.url),'utf8'));
const c=read('categories/file-sync.json'),en=read('site/src/i18n/cloud-file-sync-en.json'),m=read('site/src/lib/product-logo-sources.json');
const by=id=>c.products.find(p=>p.id===id);
test('cloud sync plans, encryption, versions and license scope stay distinct',()=>{
 const a=by('icloud-drive'),p=by('pcloud'),k=by('koofr'),f=by('filen');
 assert.equal(a.features.e2e_encrypt.value,'partial');assert.equal(a.features.versions.value,'partial');assert.equal(a.features.mobile.value,'yes');
 assert.match(a.free_tier_limits,/免费 5 GB 与 iCloud 照片、设备备份等共用/);assert.match(a.free_tier_limits,/所有参与者启用 ADP/);
 assert.match(a.free_tier_limits,/英国新用户不可启用 ADP/);assert.equal(a.prices.find(x=>x.plan==='China mainland 12 TB').price,'398');assert.equal(a.prices.find(x=>x.plan==='Japan 12 TB').price,'11000');assert.equal(a.prices.find(x=>x.plan==='US 12 TB').price,'59.99');
 assert.equal(p.features.e2e_encrypt.value,'paid');assert.equal(p.features.block_level.value,'partial');assert.match(p.free_tier_limits,/持有人寿命较短者/);assert.match(p.free_tier_limits,/免费 30 天、付费 60 天/);assert.match(p.free_tier_limits,/Crypto 删除/);assert.equal(p.prices.find(x=>x.plan==='10 TB').price,'29.99');
 assert.equal(k.features.e2e_encrypt.value,'partial');assert.equal(k.open_source,false);assert.match(k.license,/MIT/);assert.match(k.free_tier_limits,/超过 5 GB 的文件不参与版本管理/);assert.match(k.free_tier_limits,/普通桌面同步 App 不支持 Vault/);assert.equal(k.prices.find(x=>x.plan==='Crate +5 TB').price,'420');
 assert.equal(f.features.e2e_encrypt.value,'yes');assert.equal(f.features.self_host.value,'no');assert.equal(f.features.block_level.value,'unknown');assert.equal(f.open_source,false);assert.match(f.free_tier_limits,/VPN\/代理等匿名化网络仍可注册但需付费/);assert.match(f.free_tier_limits,/新买断已停止/);assert.match(f.free_tier_limits,/不传播相应方向删除/);assert.equal(f.prices.find(x=>x.plan==='Pro X annual').price,'399.99');
 for(const x of [a,p,k,f]){assert.deepEqual(Object.keys(x.features),c.features.map(y=>y.key));assert.equal(c.products.filter(y=>y.id===x.id).length,1);assert.equal(x.open_source,false);assert.equal(x.features.self_host.value,'no');
 for(const t of [x.summary,x.price_summary,x.free_tier_limits,...x.prices.map(y=>y.note),...Object.values(x.features).map(y=>y.note)]){assert.equal(typeof en[t],'string',t);assert.doesNotMatch(en[t],/[\u4e00-\u9fff]/,t)}}
});
test('exact designated media logos, not generic marks',()=>{
 for(const [id,hash] of [['filen','286cee8f6bebb472fc46fccf02680cd7f0cc381b93d0c8e8f1e2cd5ab6433a21'],['koofr','ec61363320657e18052f0f081e216e56d3daa5f1cfd06d13c3dd76e0f1130de7']]){
  assert.match(m[id],id==='filen'?/^https:\/\/cdn\.filen\.io\/PressKit\.zip$/:/^https:\/\/app\.koofr\.net\/content\/links\//);
  assert.equal(createHash('sha256').update(fs.readFileSync(new URL('../../site/public/product-logos/'+id+'.webp',import.meta.url))).digest('hex'),hash);
 }for(const id of ['icloud-drive','pcloud'])assert.equal(m[id],undefined);
});
