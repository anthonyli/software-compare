import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createHash} from 'node:crypto';
const read=p=>fs.readFileSync(new URL('../../'+p,import.meta.url));
const json=p=>JSON.parse(read(p));
const c=json('categories/self-hosted-wikis.json');
const en=json('site/src/i18n/self-hosted-wikis-en.json');
const logos=json('site/src/lib/product-logo-sources.json');
test('team wiki comparisons distinguish private permissions, realtime, backups, and source available plans',()=>{
 const [book,wiki,doku,media,outline,xwiki]=c.products;
 assert.deepEqual(c.products.map(x=>x.id),['bookstack','wiki-js','dokuwiki','mediawiki','outline-wiki','xwiki']);
 assert.equal(book.github_url,null);assert.equal(book.github_stars,null);assert.equal(book.source_repo_url,'https://codeberg.org/bookstack/bookstack');assert.equal(book.source_repo_label,'Codeberg');
 assert.match(book.free_tier_limits,/无企业功能付费墙/);assert.match(book.features.backup.note,/APP_KEY/);assert.equal(book.features.realtime.value,'unknown');
 assert.equal(wiki.latest_release,'3.13.0');assert.equal(wiki.features.realtime.value,'yes');assert.match(wiki.features.realtime.note,/Live Notes/);assert.match(wiki.features.integrations.note,/默认关闭的可选 MCP/);assert.match(wiki.features.backup.note,/不能视为完整数据库/);
 assert.match(doku.features.self_host.note,/不需要数据库/);assert.match(doku.features.integrations.note,/默认关闭/);assert.equal(doku.license,'GPL-2.0');
 assert.equal(media.github_url,null);assert.equal(media.github_stars,null);assert.equal(media.source_repo_url,'https://gerrit.wikimedia.org/g/mediawiki/core');assert.equal(media.features.permissions.value,'partial');assert.match(media.features.permissions.note,/不适合可靠的私有逐页访问控制/);
 assert.equal(outline.open_source,false);assert.match(outline.license,/BSL-1.1/);assert.match(outline.free_tier_limits,/2030-12-22/);assert.match(outline.free_tier_limits,/不是 OSI 开源/);assert.match(outline.free_tier_limits,/无永久免费托管/);assert.deepEqual(outline.prices.map(x=>x.price),['0','30','40','480','6000']);assert.match(outline.features.integrations.note,/自建 MCP 具体方案权限未核实/);
 assert.match(xwiki.free_tier_limits,/CC BY/);assert.match(xwiki.features.realtime.note,/16.9.0\+ 默认开启/);assert.match(xwiki.features.backup.note,/XAR 内容导出不等于完整备份/);
 for(const p of c.products){assert.deepEqual(Object.keys(p.features),c.features.map(x=>x.key));assert.ok(p.sources.length>=4&&p.sources.every(u=>u.startsWith('https://')));for(const k of [p.summary,p.price_summary,p.free_tier_limits,p.latest_release_date_note,p.pricing_model,...p.prices.flatMap(x=>[x.plan,x.note].filter(Boolean)),...Object.values(p.features).map(x=>x.note)]){assert.equal(typeof en[k],'string',k);assert.doesNotMatch(en[k],/[\u4e00-\u9fff]/,k)}}
 assert.match(read('site/src/config.ts').toString(),/"presentation-tools", "self-hosted-wikis", "collaborative-whiteboards"/);
 assert.match(read('site/src/pages/c/[slug].astro').toString(),/data-self-hosted-wiki-notes/);
 for(const f of c.features)assert.match(read('site/src/i18n/labels.ts').toString(),new RegExp('self-hosted-wikis:'+f.key));
});
test('BookStack and XWiki exact permitted marks; remaining products use fallback',()=>{
 assert.equal(logos.xwiki,"https://www.xwiki.org/xwiki/bin/download/Main/Logo/XWiki-logo-color.svg?rev=1.1");
 assert.equal(logos.bookstack,'https://www.bookstackapp.com/');
 assert.equal(createHash('sha256').update(read('site/public/product-logos/bookstack.webp')).digest('hex'),'aa32fc2b50fba0bda3f61b41d09f9fa98cc5b9570903b738e894d2c6d129c7af');
 assert.match(read('docs/design/product-logos.md').toString(),/https:\/\/www\.bookstackapp\.com\/about\/project-faq\//);
 for(const p of c.products.filter(p=>!['bookstack','dokuwiki','xwiki'].includes(p.id)))assert.equal(logos[p.id],undefined,p.id);
});
