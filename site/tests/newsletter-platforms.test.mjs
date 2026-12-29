import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createHash} from 'node:crypto';
const read=p=>JSON.parse(fs.readFileSync(new URL('../../'+p,import.meta.url),'utf8'));
const c=read('categories/newsletter-platforms.json'),en=read('site/src/i18n/newsletter-platforms-en.json'),logos=read('site/src/lib/product-logo-sources.json');
test('Newsletter tools separate list size, sending, payments, subscriber portability and self-hosted costs',()=>{
 const [b,h,k,m,s,l]=c.products;
 assert.deepEqual(c.products.map(p=>p.id),['buttondown','beehiiv','kit-newsletter','mailerlite','substack','listmonk']);
 assert.match(b.free_tier_limits,/每天最多向整个名单发送一封/);assert.equal(b.features.paid_subscription.value,'paid');
 assert.match(h.free_tier_limits,/Free、Lite、Pro、Enterprise/);assert.equal(h.prices[2].price,'588');
 assert.match(k.free_tier_limits,/不含中国大陆/);assert.equal(k.features.automation.value,'paid');assert.match(k.free_tier_limits,/5 个智能推荐位可编辑也可关闭/);assert.match(k.free_tier_limits,/3.5%\+\$0.30/);
 assert.match(m.free_tier_limits,/每发给 1 人算 1 封/);assert.match(m.free_tier_limits,/自动升档差额收费/);
 assert.match(s.free_tier_limits,/10% 收入抽成/);assert.equal(s.prices[1].price,'50');
 assert.equal(l.latest_release,'6.2.0');assert.equal(l.features.self_host.value,'yes');assert.match(l.free_tier_limits,/非免费托管发送服务/);
 for(const p of c.products){
  assert.deepEqual(Object.keys(p.features),c.features.map(x=>x.key));if(p.id==='kit-newsletter')assert.equal(logos[p.id],'https://media.kit.com/images/logos/kit-logo-soft-black.svg');else if(p.id==='buttondown')assert.equal(logos[p.id],"https://raw.githubusercontent.com/buttondown/brand/61279b01677a95d2e29fbb30f4297360962d59fe/Buttondown_Logo.svg");else assert.equal(logos[p.id],undefined,p.id);assert(p.sources.length>=5);
  for(const str of [p.summary,p.price_summary,p.free_tier_limits,p.latest_release_date_note,...p.prices.map(x=>x.note),...Object.values(p.features).map(x=>x.note)].filter(x=>/[\u4e00-\u9fff]/.test(x))){assert.equal(typeof en[str],'string',str);assert.doesNotMatch(en[str],/[\u4e00-\u9fff]/,str);}
 }
});
test('Newsletter category and exact search are bilingual',async()=>{
 assert.match(fs.readFileSync(new URL('../src/config.ts',import.meta.url),'utf8'),/"rss-readers", "menu-bar-calendars", "newsletter-platforms"/);
 assert.match(en[c.notes],/free publishing does not imply free monetization/);
 assert.match(fs.readFileSync(new URL('../src/pages/c/[slug].astro',import.meta.url),'utf8'),/data-newsletter-notes/);
 const {prepareSearchIndex,searchCatalog}=await import('../src/lib/search.mjs');
 const idx=prepareSearchIndex(c.products.map(p=>({...p,category_name:c.category_name_zh,category_name_en:en[c.category_name_zh],summary_en:en[p.summary]})));
 for(const p of c.products)assert.equal(searchCatalog(idx,p.name)[0].id,p.id);
 for(const q of [c.category_name_zh,en[c.category_name_zh]])assert.deepEqual(searchCatalog(idx,q).map(p=>p.id).sort(),c.products.map(p=>p.id).sort());
});

test("Kit exact official editorial product mark is retained",()=>{
 const sha=p=>createHash("sha256").update(fs.readFileSync(new URL(p,import.meta.url))).digest("hex");
 assert.equal(sha("../public/product-logos/kit-newsletter.webp"),"9c0f08fab16cd8d049a0a300f7812bc0f3ecda37bc5c398fe9bd16020975ef10");
 assert.equal(sha("../public/licenses/product-logos/kit-newsletter-source.svg.txt"),"5af1b83a71fbcb67bbd0b25cb16e809429f12476afb6e04bb3a8e491884df0ac");
 assert.match(fs.readFileSync(new URL("../public/licenses/product-logos/kit-newsletter.txt",import.meta.url),"utf8"),/https:\/\/kit.com\/brand/);
});

test('The interactive search preview keeps all three email tool groups discoverable',async()=>{
 const {prepareSearchIndex,searchCatalog,SEARCH_PREVIEW_LIMIT}=await import('../src/lib/search.mjs');
 const rows=['transactional-email','email-clients','newsletter-platforms'].flatMap(slug=>{
  const category=read('categories/'+slug+'.json');
  return category.products.map(p=>({...p,category_name:category.category_name_zh}));
 });
 const hits=searchCatalog(prepareSearchIndex(rows),'邮件',SEARCH_PREVIEW_LIMIT).map(p=>p.id);
 for(const id of ['resend','brevo','mailersend','buttondown','beehiiv','kit-newsletter','mailerlite','substack','listmonk','apple-mail','thunderbird'])assert(hits.includes(id),id);
 assert.equal(SEARCH_PREVIEW_LIMIT,24);
});
