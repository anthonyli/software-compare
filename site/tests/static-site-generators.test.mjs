import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const read=p=>fs.readFileSync(new URL('../../'+p,import.meta.url),'utf8'), json=p=>JSON.parse(read(p)), cat=json('categories/static-site-generators.json'), en=json('site/src/i18n/static-site-generators-en.json'), logo=json('site/src/lib/product-logo-sources.json');
test('static site generators distinguish hosting, extensions and dynamic rendering',()=>{
 const [astro,hugo,jekyll,eleventy,zola,hexo]=cat.products;
 assert.deepEqual(cat.products.map(x=>x.id),['astro','hugo','jekyll','eleventy','zola','hexo']);
 assert.equal(astro.features.on_demand.value,'yes'); assert.match(astro.free_tier_limits,/22.23.4\+/); assert.equal(astro.features.feeds.value,'partial');
 assert.equal(hugo.features.on_demand.value,'no');assert.equal(hugo.features.feeds.value,'yes');assert.match(hugo.free_tier_limits,/可信输入/);
 assert.match(jekyll.free_tier_limits,/白名单插件/); assert.equal(jekyll.features.feeds.value,'partial');
 assert.match(eleventy.free_tier_limits,/v4.*alpha/);assert.equal(eleventy.github_url,'https://github.com/11ty/buildawesome');
 assert.equal(zola.license,'EUPL-1.2'); assert.match(zola.free_tier_limits,/搜索索引默认关闭/); assert.equal(zola.features.feeds.value,'yes');
 assert.equal(hexo.features.i18n.value,'partial'); assert.equal(hexo.features.feeds.value,'partial');
 for(const x of cat.products){ assert.equal(x.features.static_html.value,'yes');assert.equal(x.open_source,true);assert.equal(logo[x.id],({astro:'https://astro.build/assets/press/astro-icon-dark.png',eleventy:'https://raw.githubusercontent.com/FortAwesome/Font-Awesome/41cfe644047fc3a4c49c22acc721cacc3e1021fe/svgs/brands/eleventy.svg',hexo:'https://github.com/hexojs/logo/blob/423b96993288632a5c499e15e5b7cf89ddd31d95/hexo-logo-avatar-transparent-background.png',jekyll:"https://github.com/jekyll/brand/blob/6121edd8cc27f233ea706d28d88c67ca546e40dd/jekyll-notext-light-transparent.png",zola:"https://github.com/getzola/zola/blob/c3a3d78dfddd34debf5254d293558e8fa045fd51/docs/static/logos/Zola-icon-cream-on-coffee.svg"})[x.id],x.id);assert.deepEqual(Object.keys(x.features),cat.features.map(y=>y.key));for(const k of [x.summary,x.price_summary,x.free_tier_limits,x.latest_release_date_note,...x.prices.map(y=>y.note),...Object.values(x.features).map(y=>y.note)].filter(Boolean)){assert.equal(typeof en[k],'string',k);assert.doesNotMatch(en[k],/[\u4e00-\u9fff]/,k)}}
 assert.match(read('site/src/config.ts'),/"documentation-site-generators", "static-site-generators", "git-clients"/); assert.match(read('site/src/pages/c/[slug].astro'),/data-static-site-generators-notes/);
});
