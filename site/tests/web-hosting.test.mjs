import {test} from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
const read=p=>JSON.parse(fs.readFileSync(new URL('../../'+p,import.meta.url),'utf8'));
const c=read('categories/web-hosting.json'),en={...read('site/src/i18n/content-en.json'),...read('site/src/i18n/web-hosting-pricing-en.json'),...read('site/src/i18n/edgeone-makers-en.json')},[v,f]=c.products;
test('website deployment has seventeen sourced complete bilingual products',()=>{assert.deepEqual(c.products.map(p=>p.id),['vercel','cloudflare-pages','render','netlify','cloudflare-workers','firebase-hosting','railway','digitalocean-app-platform','aws-amplify-hosting','github-pages','firebase-app-hosting','coolify','google-ai-studio-starter-tier','koyeb','dokploy','edgeone-makers','gitlab-pages']);for(const p of c.products){assert.deepEqual(Object.keys(p.features).sort(),c.features.map(f=>f.key).sort());assert.equal(p.collected_at,({'cloudflare-workers':'2026-11-17','firebase-hosting':'2026-11-22','railway':'2026-11-22','digitalocean-app-platform':'2026-11-22','aws-amplify-hosting':'2026-11-22','github-pages':'2026-11-22','firebase-app-hosting':'2026-11-25','coolify':'2026-12-07','google-ai-studio-starter-tier':'2026-12-07','koyeb':'2026-12-07','dokploy':'2026-12-07','edgeone-makers':'2026-12-24','gitlab-pages':'2026-12-24'})[p.id]||'2026-11-16');assert(p.sources.length>=4);assert.match(p.free_tier_limits,/未开户、绑卡、部署或实测/);}const strings=v=>typeof v==='string'?[v]:v&&typeof v==='object'?Object.values(v).flatMap(strings):[];for(const s of strings(c).filter(s=>/[\u4e00-\u9fff]/.test(s)))assert(en[s],s);});
test('Hobby scope, quota periods and overage are distinct from paid Pro',()=>{assert.equal(v.features.card_required.value,'unknown');assert.equal(v.features.commercial.value,'partial');assert.match(v.features.commercial.note,/个人或非商业.*personal or non-commercial/);assert.match(v.features.overage.note,/30天.*7天.*自动按量计费/);assert.match(v.features.functions.note,/每月.*4小时.*360GB/);assert.equal(v.prices[1].price,'20');assert.match(v.prices[1].note,/额外部署席位.*超抵扣/);});
test('Pages free static requests do not imply unlimited builds or Functions',()=>{assert.equal(f.features.card_required.value,'no');assert.equal(f.features.commercial.value,'unknown');assert.match(f.features.build_limits.note,/每月500.*1个并发.*20分钟/);assert.match(f.features.functions.note,/共享每天10万.*UTC零点/);assert.match(f.features.static_hosting.note,/不调用Functions/);assert.match(f.features.overage.note,/fail open.*fail closed/);assert.match(f.free_tier_limits,/2万文件.*25MiB/);});

test('Render distinguishes workspace quotas, static CDN and dynamic instance limits',()=>{const r=c.products[2];assert.equal(r.id,'render');assert.match(r.features.static_hosting.note,/5GB.*2个.*0.25/);assert.match(r.features.build_limits.note,/500 Starter.*不是500次.*120分钟/);assert.match(r.features.functions.note,/750.*自然月.*15分钟.*1分钟.*不套用静态站/);assert.match(r.features.overage.note,/0.15.*1000.*既有部署继续运行/);assert.equal(r.features.commercial.value,'unknown');assert.equal(r.features.card_required.value,'no');});
test('all Render public fields translate after actual cleanPublicText normalization',()=>{
 const source=fs.readFileSync(new URL('../src/lib/display.ts',import.meta.url),'utf8');
 const leak=source.slice(source.indexOf('const LEAK ='),source.indexOf('export const PRICE_CAVEAT'));
 const fn=source.slice(source.indexOf('export function cleanPublicText'),source.indexOf('export function parseCurrency')).replace('export function','function').replace('(input: string | null | undefined): string','(input)');
 const clean=new Function(leak+fn+';return cleanPublicText;')();const r=c.products[2];
 for(const raw of [r.summary,r.price_summary,r.free_tier_limits,...r.prices.flatMap(x=>[x.plan,x.note]),...Object.values(r.features).map(x=>x.note)]){const key=clean(raw);assert(en[key],key);assert.doesNotMatch(en[key],/[\u4e00-\u9fff]/);}
});

test('Netlify shares credits across team and resources without implying free previews or calendar-month resets',()=>{const n=c.products[3];assert.equal(n.id,'netlify');assert.match(n.features.static_hosting.note,/300 credits.*20 credits\/GB.*2 credits\/1万/);assert.match(n.features.build_limits.note,/15 credits.*但其请求及计算.*1个并发/);assert.match(n.features.functions.note,/10 credits\/GB-hour.*Edge Functions不计入计算/);assert.equal(n.features.commercial.value,'yes');assert.equal(n.features.card_required.value,'unknown');assert.match(n.features.overage.note,/整个团队.*不能购买.*不结转.*而非自然月/);assert.match(n.free_tier_limits,/2025-09-04.*Legacy/);});

test('all Netlify public fields translate after actual cleanPublicText normalization',()=>{
 const source=fs.readFileSync(new URL('../src/lib/display.ts',import.meta.url),'utf8');
 const leak=source.slice(source.indexOf('const LEAK ='),source.indexOf('export const PRICE_CAVEAT'));
 const fn=source.slice(source.indexOf('export function cleanPublicText'),source.indexOf('export function parseCurrency')).replace('export function','function').replace('(input: string | null | undefined): string','(input)');
 const clean=new Function(leak+fn+';return cleanPublicText;')();const r=c.products[3];
 for(const raw of [r.summary,r.price_summary,r.free_tier_limits,...r.prices.flatMap(x=>[x.plan,x.note]),...Object.values(r.features).map(x=>x.note)]){const key=clean(raw);assert(en[key],key);assert.doesNotMatch(en[key],/[\u4e00-\u9fff]/);}
});

test('Workers separates assets, daily compute, monthly build minutes and failure modes',()=>{
 const w=c.products.find(p=>p.id==='cloudflare-workers');assert(w);
 assert.match(w.features.static_hosting.note,/2万文件.*25MiB.*SSR/);
 assert.match(w.features.build_limits.note,/3000构建分钟.*1个并发.*20分钟.*不是Pages/);
 assert.match(w.features.functions.note,/每天10万.*10ms.*Pages Functions共用/);
 assert.match(w.features.overage.note,/1027.*fail open.*fail closed.*run_worker_first.*429.*不回退/);
 assert.equal(w.features.commercial.value,'unknown');assert.equal(w.features.card_required.value,'no');
 assert.match(w.free_tier_limits,/UTC零点.*共享/);
});
test('Workers translations survive the actual public-text cleaning chain',()=>{
 const source=fs.readFileSync(new URL('../src/lib/display.ts',import.meta.url),'utf8');
 const leak=source.slice(source.indexOf('const LEAK ='),source.indexOf('export const PRICE_CAVEAT'));
 const fn=source.slice(source.indexOf('export function cleanPublicText'),source.indexOf('export function parseCurrency')).replace('export function','function').replace('(input: string | null | undefined): string','(input)');
 const clean=new Function(leak+fn+';return cleanPublicText;')();const w=c.products.find(p=>p.id==='cloudflare-workers');
 for(const raw of [w.summary,w.price_summary,w.free_tier_limits,...w.prices.flatMap(x=>[x.plan,x.note]),...Object.values(w.features).map(x=>x.note)]){const key=clean(raw);assert(key,key);assert(en[key],key);assert.doesNotMatch(en[key],/[\u4e00-\u9fff]/);}
});

test('Firebase Hosting distinguishes conflicting transfer periods, external builds, and paid dynamic backends', () => {
  const p = c.products.find(({ id }) => id === 'firebase-hosting');
  assert(p);
  assert.deepEqual(Object.fromEntries(Object.entries(p.features).map(([key, feature]) => [key, feature.value])), {
    static_hosting: 'yes', build_limits: 'partial', functions: 'paid', commercial: 'unknown', overage: 'partial', card_required: 'no',
  });
  assert.equal(p.prices.length, 1);
  assert.match(p.free_tier_limits, /每项目 10 GB.*每天 360 MB.*每月 10 GB.*周期不一致/);
  assert.match(p.features.build_limits.note, /GitHub Actions.*不等于 Hosting 赠送构建分钟.*App Hosting.*Cloud Build/);
  assert.match(p.features.functions.note, /Cloud Functions for Firebase 或 Cloud Run.*需 Blaze.*独立计量/);
  assert.match(p.features.overage.note, /无法部署新内容.*USD 0\.026\/GB.*宽限.*暂停至下月.*冲突/);
  assert.match(p.features.overage.note, /两处均列 USD 0\.15\/GB/);
  assert.match(p.features.card_required.note, /Spark 不需要支付方式.*Blaze.*结算账号/);

  const source = fs.readFileSync(new URL('../src/lib/display.ts', import.meta.url), 'utf8');
  const leak = source.slice(source.indexOf('const LEAK ='), source.indexOf('export const PRICE_CAVEAT'));
  const fn = source.slice(source.indexOf('export function cleanPublicText'), source.indexOf('export function parseCurrency')).replace('export function','function').replace('(input: string | null | undefined): string','(input)');
  const clean = new Function(leak + fn + ';return cleanPublicText;')();
  for (const raw of [p.summary, p.price_summary, p.free_tier_limits, ...p.prices.flatMap((row) => [row.plan, row.note]), ...Object.values(p.features).map((row) => row.note)]) {
    const key = clean(raw);
    assert(en[key], key);
    assert.doesNotMatch(en[key], /[\u4e00-\u9fff]/);
  }
});

test('Railway distinguishes ongoing Free, the trial, and service-backed compute', () => {
  const p = c.products.find(({ id }) => id === 'railway');
  assert(p);
  assert.deepEqual(Object.fromEntries(Object.entries(p.features).map(([key, f]) => [key, f.value])), {
    static_hosting: 'yes', build_limits: 'partial', functions: 'partial', commercial: 'unknown', overage: 'partial', card_required: 'no',
  });
  assert.match(p.price_summary, /每账期有 USD 1.*无需信用卡.*Hobby USD 5\/月、Pro USD 20\/月.*等额/);
  assert.match(p.free_tier_limits, /1 个项目、最多 3 个服务.*1 vCPU.*0\.5 GB RAM.*无出站流量.*最多 30 天，提供一次性 USD 5 额度.*重新部署/);
  assert.match(p.features.static_hosting.note, /不含自定义域名.*默认关闭的 Beta.*不等于边缘计算/);
  assert.match(p.features.build_limits.note, /镜像上限 4 GB.*PR 预览环境.*仍计入资源用量/);
  assert.match(p.features.functions.note, /96 KB.*单文件 TypeScript.*Bun.*作为普通 Railway 服务/);
  assert.match(p.features.overage.note, /卷存储共用，不结转.*暂停至下个账期或升级.*20\/vCPU\/月.*10\/GB\/月.*0\.05\/GB.*0\.15\/GB\/月/);
});

test('DigitalOcean App Platform separates free static apps, metered functions, and preview costs', () => {
  const p = c.products.find(({ id }) => id === 'digitalocean-app-platform');
  assert(p);
  assert.deepEqual(Object.fromEntries(Object.entries(p.features).map(([key, f]) => [key, f.value])), {
    static_hosting: 'yes', build_limits: 'partial', functions: 'partial', commercial: 'unknown', overage: 'yes', card_required: 'partial',
  });
  assert.match(p.price_summary, /前三个纯静态 App 免费.*USD 3\/月.*USD 5\/月.*50 GiB/);
  assert.match(p.free_tier_limits, /不按静态组件个数.*1 GiB.*按存续时间累积.*团队合并.*不结转.*USD 0\.02\/GiB/);
  assert.match(p.features.static_hosting.note, /Spaces CDN.*不需要运行容器/);
  assert.match(p.features.build_limits.note, /单次构建超过 1 小时.*不是每月构建分钟.*预览方案会创建独立 App.*不能假定免费/);
  assert.match(p.features.functions.note, /团队每月合计 90,000 GiB 秒免费.*函数组件.*USD 0\.0000185\/GiB 秒.*100 毫秒.*出站流量规则仍适用/);
  assert.match(p.features.overage.note, /按秒累积.*团队内按月汇总.*不结转.*USD 0\.02\/GiB/);
  assert.match(p.features.card_required.note, /有效支付方式，不一定要信用卡/);

  const source = fs.readFileSync(new URL('../src/lib/display.ts', import.meta.url), 'utf8');
  const leak = source.slice(source.indexOf('const LEAK ='), source.indexOf('export const PRICE_CAVEAT'));
  const fn = source.slice(source.indexOf('export function cleanPublicText'), source.indexOf('export function parseCurrency')).replace('export function','function').replace('(input: string | null | undefined): string','(input)');
  const clean = new Function(leak + fn + ';return cleanPublicText;')();
  for (const raw of [p.summary, p.price_summary, p.free_tier_limits, ...p.prices.flatMap((row) => [row.plan, row.note]), ...Object.values(p.features).map((row) => row.note)]) {
    const key = clean(raw);
    assert(en[key], key);
    assert.doesNotMatch(en[key], /[\u4e00-\u9fff]/);
  }
});

test('AWS Amplify Hosting separates shared AWS credits from per-service quotas and metered hosting', () => {
  const p = c.products.find(({ id }) => id === 'aws-amplify-hosting');
  assert(p);
  assert.deepEqual(Object.fromEntries(Object.entries(p.features).map(([key, f]) => [key, f.value])), {
    static_hosting: 'yes', build_limits: 'partial', functions: 'partial', commercial: 'partial', overage: 'partial', card_required: 'partial',
  });
  assert.deepEqual(p.prices, []);
  assert.match(p.price_summary, /0\.01\/分钟.*0\.023\/GB\/月.*0\.15\/GB.*共享 AWS 抵扣.*不是 Amplify 每月免费档/);
  assert.match(p.free_tier_limits, /USD 100 初始抵扣.*最多可再获 USD 100.*共享.*最多 6 个月.*抵扣先用尽.*实际到期以账户为准.*2025 年 7 月 15 日前.*历史规则/);
  assert.match(p.features.static_hosting.note, /CDN.*amplifyapp\.com.*自定义域名和 TLS.*手动部署仅支持静态站/);
  assert.match(p.features.build_limits.note, /默认 30 分钟.*5 至 120 分钟.*5 GB.*单次.*不是每月.*PR 预览占用应用分支额度/);
  assert.match(p.features.functions.note, /托管 SSR.*0\.30\/百万请求.*0\.20\/GB 小时.*不是通用 Lambda 额度/);
  assert.match(p.features.overage.note, /账户会关闭，已部署资源无法访问.*不会仅因到达上限就自动切到付费.*Paid 账户.*适用抵扣.*超出后按量付费/);
  assert.match(p.features.card_required.note, /多数简化注册无需提交支付方式.*高级注册需要有效付款方式/);

  const source = fs.readFileSync(new URL('../src/lib/display.ts', import.meta.url), 'utf8');
  const leak = source.slice(source.indexOf('const LEAK ='), source.indexOf('export const PRICE_CAVEAT'));
  const fn = source.slice(source.indexOf('export function cleanPublicText'), source.indexOf('export function parseCurrency')).replace('export function','function').replace('(input: string | null | undefined): string','(input)');
  const clean = new Function(leak + fn + ';return cleanPublicText;')();
  for (const raw of [p.summary, p.price_summary, p.free_tier_limits, ...Object.values(p.features).map((row) => row.note)]) {
    const key = clean(raw);
    assert(en[key], key);
    assert.doesNotMatch(en[key], /[\u4e00-\u9fff]/);
  }
});

test('GitHub Pages distinguishes private publishing, static constraints, and soft limits', () => {
  const p = c.products.find(({ id }) => id === 'github-pages');
  assert(p);
  assert.deepEqual(Object.values(p.features).map(({ value }) => value), ['yes','partial','no','partial','partial','unknown']);
  assert.match(p.price_summary, /公开仓库.*私有源仓库.*不代表发布的站点也私有/);
  assert.match(p.free_tier_limits, /最多 1 GB.*每月 100 GB.*Enterprise Cloud 组织项目站点.*Pro/);
  assert.match(p.features.build_limits.note, /每小时 10 次软上限.*自定义 GitHub Actions.*超过 10 分钟/);
  assert.match(p.features.commercial.note, /在线业务、电商站点.*商业 SaaS.*不等于所有商业相关文档/);
  assert.match(p.features.overage.note, /限流.*自动按用量付费.*Actions/);
});

test('Firebase App Hosting uses Blaze and separate cached, uncached and compute meters',()=>{
 const p=c.products.find(p=>p.id==='firebase-app-hosting');
 assert.equal(p.pricing_model,'按量付费');
 assert.match(p.features.build_limits.note,/每个结算账号每月含 2,500.*不是 App Hosting 单独赠送/);
 assert.match(p.price_summary,/没有 Spark 档.*每月 10 GiB.*USD 0\.15.*USD 0\.20/);
 assert.match(p.features.functions.note,/Cloud Run.*Next\.js.*Angular/);
 assert.equal(p.features.overage.value,'yes');
 assert.match(p.features.overage.note,/预算告警不是硬性费用上限/);
 assert.equal(p.features.card_required.value,'partial');
 assert.match(p.features.card_required.note,/有效支付方式.*其他支付方式/);
 assert.match(c.products.find(p=>p.id==='firebase-hosting').features.card_required.note,/Spark 不需要支付方式/);
});

test('Coolify separates self-hosted software, Cloud control plane, and workload costs', () => {
  const p = c.products.find(({ id }) => id === 'coolify');
  assert.equal(p.license, 'Apache-2.0');
  assert.deepEqual(Object.values(p.features).map(({ value }) => value), ['yes','partial','no','yes','partial','no']);
  assert.match(p.price_summary, /5 美元包含 2 台.*3 美元\/月/);
  assert.match(p.free_tier_limits, /只负责备份自身管理面.*不自动备份.*数据库或数据卷/);
  assert.match(p.features.card_required.note, /自托管无需.*Cloud 支付方式未确认/);
  const source=fs.readFileSync(new URL('../src/lib/display.ts',import.meta.url),'utf8');
  const leak=source.slice(source.indexOf('const LEAK ='),source.indexOf('export const PRICE_CAVEAT'));
  const fn=source.slice(source.indexOf('export function cleanPublicText'),source.indexOf('export function parseCurrency')).replace('export function','function').replace('(input: string | null | undefined): string','(input)');
  const clean=new Function(leak+fn+';return cleanPublicText;')();
  for(const raw of [p.summary,p.price_summary,p.free_tier_limits,...Object.values(p.features).map(x=>x.note)]) {
    assert(en[clean(raw)],raw);
    assert.doesNotMatch(en[clean(raw)],/[\u4e00-\u9fff]/);
  }
});

test('Google AI Studio Starter Tier scopes eligible no-card hosting and does not copy standard quotas',()=>{
 const p=c.products.find(p=>p.id==='google-ai-studio-starter-tier');assert(p);assert.equal(p.prices[0].price,'0');
 assert.equal(p.features.card_required.value,'no');assert.match(p.price_summary,/最多 2 个活跃 Web 应用/);
 assert.match(p.free_tier_limits,/仅 1 个托管项目.*单个地区.*Google Workspace.*付款|仅 1 个托管项目.*单个地区.*Google Workspace.*付费 Cloud Billing/);
 assert.match(p.features.static_hosting.note,/自定义域名需升级/);assert.match(p.features.overage.note,/暂停对应服务.*主动升级.*不会仅因超额自动扣费/);
 assert.doesNotMatch(p.features.functions.note,/200 万|2,000,000/);
 const source=fs.readFileSync(new URL('../src/lib/display.ts',import.meta.url),'utf8');
 const leak=source.slice(source.indexOf('const LEAK ='),source.indexOf('export const PRICE_CAVEAT'));
 const fn=source.slice(source.indexOf('export function cleanPublicText'),source.indexOf('export function parseCurrency')).replace('export function','function').replace('(input: string | null | undefined): string','(input)');
 const clean=new Function(leak+fn+';return cleanPublicText;')();
 for(const raw of [p.summary,p.price_summary,p.free_tier_limits,...p.prices.flatMap(r=>[r.plan,r.note]),...Object.values(p.features).map(x=>x.note)])assert(en[clean(raw)],raw);
});

test('Koyeb separates new paid deployment, existing free instance, verification hold and disputed fees',()=>{
 const p=c.products.find(p=>p.id==='koyeb');assert(p);assert.equal(p.pricing_model,'按量付费');assert.equal(p.prices[0].price,'29');
 assert.match(p.price_summary,/新用户部署需选择付费方案.*USD 10 计算额度.*旧 Starter/);
 assert.match(p.free_tier_limits,/每组织 1 个.*512 MB.*0\.1 vCPU.*2 GB SSD.*闲置 1 小时.*不支持持久卷/);
 assert.equal(p.features.card_required.value,'yes');assert.match(p.features.card_required.note,/USD 29 预授权.*另.*预授权不是订阅收费/);
 assert.match(p.features.overage.note,/USD 0\.04\/GB.*暂未收取出站费.*未核实/);
 const source=fs.readFileSync(new URL('../src/lib/display.ts',import.meta.url),'utf8');
 const leak=source.slice(source.indexOf('const LEAK ='),source.indexOf('export const PRICE_CAVEAT'));
 const fn=source.slice(source.indexOf('export function cleanPublicText'),source.indexOf('export function parseCurrency')).replace('export function','function').replace('(input: string | null | undefined): string','(input)');
 const clean=new Function(leak+fn+';return cleanPublicText;')();
 for(const raw of [p.summary,p.price_summary,p.free_tier_limits,...p.prices.flatMap(r=>[r.plan,r.note]),...Object.values(p.features).map(x=>x.note)]){assert(en[clean(raw)],raw);assert.doesNotMatch(en[clean(raw)],/[\u4e00-\u9fff]/);}
});

test('Dokploy separates Apache core, DSAL modules and three hosting modes',()=>{
 const p=c.products.find(p=>p.id==='dokploy');assert(p);assert.equal(p.latest_release,'v0.31.8');
 assert.match(p.license,/Apache-2\.0.*DSAL 1\.0/);
 assert.deepEqual(p.prices.map(x=>x.price),['0','4.50','43.20','15','144','4.50','43.20','19.99','39.99','79.99','159.99']);
 assert.match(p.price_summary,/4\.50.*43\.20.*144.*43\.20.*服务器另计.*19\.99.*不需另购 Connect/);
 assert.equal(p.verified_at,'2026-12-24');
 assert.deepEqual(p.prices.slice(1,7).map(x=>[x.price,x.period]),[['4.50','month'],['43.20','year'],['15','month'],['144','year'],['4.50','month'],['43.20','year']]);
 assert.match(p.free_tier_limits,/明确无免费试用/);
 assert.match(en[p.price_summary],/US\$43\.20 per server yearly.*US\$144\/year for three.*US\$43\.20\/year each.*monthly only/);
 assert.match(p.features.commercial.note,/DSAL 1\.0.*生产使用需商业协议/);
 assert.match(p.features.overage.note,/每月 2 TB.*USD 0\.03\/GB/);
 assert.equal(p.features.functions.value,'no');assert.equal(p.features.card_required.value,'no');
 const source=fs.readFileSync(new URL('../src/lib/display.ts',import.meta.url),'utf8');
 const leak=source.slice(source.indexOf('const LEAK ='),source.indexOf('export const PRICE_CAVEAT'));
 const fn=source.slice(source.indexOf('export function cleanPublicText'),source.indexOf('export function parseCurrency')).replace('export function','function').replace('(input: string | null | undefined): string','(input)');
 const clean=new Function(leak+fn+';return cleanPublicText;')();
 for(const raw of [p.license,p.summary,p.price_summary,p.free_tier_limits,...p.prices.flatMap(r=>[r.plan,r.note]),...Object.values(p.features).map(x=>x.note)]){assert(en[clean(raw)],raw);assert.doesNotMatch(en[clean(raw)],/[\u4e00-\u9fff]/);}
});

test('Coolify annual rates distinguish the base and per-server charges', () => {
  const p=c.products.find(({id})=>id==='coolify');
  assert.equal(p.verified_at,'2026-12-23');
  assert.deepEqual(p.prices.map(r=>[r.price,r.currency,r.period]),[
    ['0','USD',null],['5','USD','month'],['48','USD','year'],['3','USD','month'],['32.40','USD','year'],
  ]);
  assert.match(p.price_summary,/48 美元\/年（含 2 台）.*32\.40 美元\/年.*80\.40 美元\/年.*20%.*10%.*实际结算金额未确认/);
  assert.match(en[p.price_summary],/US\$48\/year.*US\$32\.40\/year.*US\$80\.40\/year.*20%.*10%.*checkout total is unverified/);
  assert.match(p.free_tier_limits,/无试用.*每个独立团队需单独订阅.*成员不限/);
  assert.match(en[p.free_tier_limits],/no free trial.*each team requires a separate subscription.*unlimited team members/);
  assert.ok(p.sources.includes('https://coolify.io/docs/start-with-cloud'));
  assert.match(fs.readFileSync(new URL('../src/i18n/index.ts',import.meta.url),'utf8'),/\.\.\.webHostingPricingEn/);
});

test('EdgeOne Makers uses current noncommercial free and paid quotas rather than legacy beta limits',()=>{
 const p=c.products.find(p=>p.id==='edgeone-makers');assert(p);assert.equal(p.open_source,false);assert.equal(p.verified_at,'2026-12-24');
 assert.match(p.summary,/原 EdgeOne Pages.*安全加速 CDN 分开/);
 assert.match(p.price_summary,/20\/月.*10\/月.*140,000 MU\/月.*年付订单总额未核实/);
 assert.match(p.features.build_limits.note,/300 分钟.*非 500 次.*20 分钟/);
 assert.match(p.features.functions.note,/300 万次.*300 万 CPU 毫秒.*100 万次、50,000 GB-s.*5 GB.*120 秒/);
 assert.match(p.free_tier_limits,/激活时点逐月.*不随周期增加或清零.*ICP 备案/);
 assert.equal(p.features.commercial.value,'no');assert.match(p.features.overage.note,/免费档到限.*不转为自动按量计费.*超额另计、不扣 MU/);
 assert.equal(p.features.card_required.value,'partial');
});

test('GitLab Pages keeps static hosting, CI quotas, private site access and identity verification separate',()=>{
 const p=c.products.find(p=>p.id==='gitlab-pages');assert(p);assert.equal(p.open_source,false);
 assert.equal(p.features.functions.value,'no');assert.equal(p.features.card_required.value,'partial');assert.equal(p.features.commercial.value,'unknown');
 assert.match(p.free_tier_limits,/每站最大 1 GB.*150 个自定义域名.*200,000 个文件条目.*月流量额度未核实.*10 GiB/);
 assert.match(p.features.static_hosting.note,/Free 可设 Pages 成员身份验证.*不等于自动私有发布/);
 assert.match(p.features.build_limits.note,/每月 400 计算分钟.*共享.*每月首日重置.*3 小时/);
 assert.match(p.features.overage.note,/停止新任务.*超额 1,000 计算分钟.*项目\/组 Runner/);
 assert.match(p.features.card_required.note,/无需信用卡.*风险身份验证.*验证不收费/);
 assert.equal(p.prices[1].price,'348');assert.equal(p.prices[1].period,'year');assert.equal(p.prices[2].price,'10');
 assert.match(p.summary,/MIT Pages daemon.*不代表整套托管服务/);
});
