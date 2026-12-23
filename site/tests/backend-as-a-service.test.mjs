import {test} from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
const read=p=>JSON.parse(fs.readFileSync(new URL('../../'+p,import.meta.url),'utf8'));
const c=read('categories/backend-as-a-service.json'),en={...read('site/src/i18n/content-en.json'),...read('site/src/i18n/baas-lifecycle-en.json')},p=c.products[0];
test('BaaS has four sourced bilingual Cloud entries',()=>{assert.equal(c.products.length,4);assert.equal(p.id,'supabase-cloud');assert.equal(p.open_source,false);assert.deepEqual(Object.keys(p.features).sort(),c.features.map(f=>f.key).sort());assert.equal(c.features.length,6);assert.equal(p.collected_at,'2026-11-16');assert.equal(p.sources.length,10);const strings=v=>typeof v==='string'?[v]:v&&typeof v==='object'?Object.values(v).flatMap(strings):[];for(const s of strings(c).filter(s=>/[\u4e00-\u9fff]/.test(s)))assert(en[s],s);assert.doesNotMatch(p.summary,/首批仅收录/);});
test('Supabase distinguishes project capacity, shared quotas and paid compute',()=>{assert.match(p.features.free_quota.note,/Owner或Admin.*暂停项目不计.*每项目500MB.*组织共享.*每月5GB.*5GB.*仅适用Storage/);assert.match(p.free_tier_limits,/不是每月新增容量.*500,000.*200万.*200/);assert.match(p.features.overage.note,/402.*不是自动.*Compute Hours不受Spend Cap/);assert.equal(p.prices[1].price,'25');assert.match(p.prices[1].note,/不是所有项目打包USD25/);});
test('Supabase availability backups and unknown eligibility remain explicit',()=>{assert.equal(p.features.always_on.value,'no');assert.match(p.features.always_on.note,/一周/);assert.equal(p.features.managed_backups.value,'no');assert.match(p.features.managed_backups.note,/不包含Storage/);assert.equal(p.features.commercial.value,'unknown');assert.equal(p.features.no_card.value,'unknown');assert.match(p.free_tier_limits,/未开户、绑卡、创建项目、调用服务或实测/);});

test('all rendered BaaS feature notes retain English after public-text normalization',()=>{
 const source=fs.readFileSync(new URL('../src/lib/display.ts',import.meta.url),'utf8');
 const leak=source.slice(source.indexOf('const LEAK ='),source.indexOf('export const PRICE_CAVEAT'));
 const fn=source.slice(source.indexOf('export function cleanPublicText'),source.indexOf('export function parseCurrency')).replace('export function','function').replace('(input: string | null | undefined): string','(input)');
 const clean=new Function(leak+fn+';return cleanPublicText;')();
 for(const feature of c.products.flatMap(product=>Object.values(product.features))){const normalized=clean(feature.note);assert(en[normalized],normalized);assert.doesNotMatch(en[normalized],/[\u4e00-\u9fff]/);}
 for(const product of c.products){for(const raw of [product.summary,product.price_summary,product.free_tier_limits,...product.prices.flatMap(r=>[r.plan,r.note])]){const normalized=clean(raw);assert(en[normalized],normalized);assert.doesNotMatch(en[normalized],/[\u4e00-\u9fff]/);}}
 assert.equal(clean(p.features.commercial.note),'按具体使用方式与现行合同确认，不推断禁止或全面允许。');
 assert.equal(clean(p.features.no_card.note),'公开账单文档仅明确付费方案要求信用卡在档；未注册验证。');
});

test('Neon scopes free quotas and avoids unsupported recovery or eligibility promises',()=>{
 const n=c.products.find(p=>p.id==='neon-cloud');assert(n);assert.deepEqual(Object.keys(n.features),c.features.map(f=>f.key));
 assert.match(n.features.free_quota.note,/100 CU-hours.*60,000 MAU.*5GB.*1GB.*20GB/);
 assert.match(n.features.overage.note,/53000.*查询与导出仍可用.*不会删除数据.*未确认/);
 assert.equal(n.features.always_on.value,'no');assert.match(n.features.always_on.note,/5分钟.*新查询自动唤醒/);
 assert.equal(n.features.managed_backups.value,'partial');assert.match(n.features.managed_backups.note,/根分支.*6小时.*1GB.*无定时备份/);
 assert.equal(n.features.commercial.value,'unknown');assert.equal(n.features.no_card.value,'partial');assert.match(n.features.no_card.note,/AI Gateway.*预付/);
});

test('Appwrite separates shared compute, freezing, inactivity deletion and unknown permissions',()=>{
 const a=c.products.find(p=>p.id==='appwrite-cloud');assert(a);assert.equal(a.open_source,false);assert.deepEqual(Object.keys(a.features),c.features.map(f=>f.key));
 assert.match(a.features.free_quota.note,/1个免费组织、2个项目.*共享.*75,000 MAU.*100 GB-hours.*2个函数.*待确认/);
 assert.match(a.features.overage.note,/只读.*跨账期持续.*不能购买额外/);
 assert.match(a.features.always_on.note,/7天.*Console开发活动.*90天.*全部资源.*邮件/);
 assert.equal(a.features.managed_backups.value,'no');assert.equal(a.features.commercial.value,'unknown');assert.equal(a.features.no_card.value,'unknown');assert.match(a.free_tier_limits,/15分钟.*仅指构建.*共用每月100 GB-hours/);
});

test('Firebase separates no-card Spark from metered Blaze and scoped spending controls',()=>{
 const f=c.products.find(p=>p.id==='firebase');assert(f);assert.equal(f.open_source,false);assert.equal(f.github_url,null);
 assert.deepEqual(Object.keys(f.features),c.features.map(x=>x.key));
 assert.equal(f.prices[0].price,'0');assert.equal(f.prices[1].price,null);
 assert.match(f.free_tier_limits,/仅一个数据库.*1 GiB.*每月出站 10 GiB.*每日读 50,000、写 20,000、删 20,000/);
 assert.match(f.features.free_quota.note,/默认存储桶.*部署 Cloud Functions 均需 Blaze/);
 assert.match(f.features.overage.note,/仅覆盖指定服务且执行有延迟.*超额照常计费/);
 assert.equal(f.features.no_card.value,'yes');assert.equal(f.features.managed_backups.value,'no');assert.equal(f.features.always_on.value,'unknown');
 assert(f.sources.includes('https://firebase.google.com/docs/storage/faqs-storage-changes-announced-sept-2024'));
});

test('Free project restoration and Zero claim windows are separate and do not imply indefinite storage',()=>{
 assert.match(p.features.always_on.note,/一周内数据库活动不足.*暂停后一年内.*超过一年不能直接恢复原项目/);
 assert.match(p.features.always_on.note,/若项目仍存在且有可下载备份.*分别导出数据库和 Storage 文件.*删除后不可恢复/);
 assert.equal(p.features.managed_backups.value,'no');
 assert(p.sources.includes('https://supabase.com/docs/guides/platform/free-project-pausing'));
 assert(p.sources.includes('https://supabase.com/kb/troubleshooting/restore-project-after-90-days-pause'));
 const a=c.products.find(p=>p.id==='appwrite-cloud');
 assert.equal(a.features.always_on.value,'no');assert.equal(a.features.no_card.value,'unknown');
 assert.match(a.features.always_on.note,/90天.*Appwrite Zero.*构建期60分钟.*延长3次、每次1小时.*固定25小时认领截止.*24小时.*延长不移动/);
 assert.match(a.features.always_on.note,/未认领即删除项目及数据.*目标组织.*即时生效/);
 assert.match(a.features.no_card.note,/普通已注册 Free 是否要求绑卡仍未确认.*Zero.*免账号、免绑卡.*独立临时入口/);
 assert.match(a.free_tier_limits,/每 IP 每日5个项目.*每小时500次函数执行和20次部署.*地区容量限制/);
 assert(a.sources.includes('https://appwrite.io/docs/zero'));
 assert.equal(a.verified_at,undefined); // Partial lifecycle review is not a new price verification.
 assert.equal(p.verified_at,undefined);
});
