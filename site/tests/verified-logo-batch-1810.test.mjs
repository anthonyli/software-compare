import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
const read=p=>readFileSync(new URL('../../'+p,import.meta.url));
const sources=JSON.parse(read('site/src/lib/product-logo-sources.json'));
const pngs=JSON.parse(read('site/src/lib/product-logo-original-png.json'));
const digest=b=>createHash('sha256').update(b).digest('hex');
const rows=[["verdaccio", "package-artifact-repositories", "https://www.verdaccio.org/img/logo/symbol/svg/verdaccio-tiny.svg", "d968d8aa00ba13d44eafa56d1a33a8b5af31c304fdfb8504b142d29f92c06b10", "webp", [96, 96], "verdaccio-source.svg.txt", "81c5d9bac37a341a0cd3b6f2b64d713f7cc438449c27e5063f715dee49eef99f"], ["jekyll", "static-site-generators", "https://github.com/jekyll/brand/blob/6121edd8cc27f233ea706d28d88c67ca546e40dd/jekyll-notext-light-transparent.png", "a5bfee402aaf51b4687431e633bfa1fab743d0a99943d1b20e0274469f58efe5", "webp", [96, 96], "jekyll-source.png", "c9abae678f6562d3c17267c5842dd6c47a9e0d942bde5bb1a97b1006991e6de3"], ["nix-package-manager", "desktop-package-managers", "https://github.com/NixOS/nixos-artwork/blob/9d2cdedd73d64a068214482902adea3d02783ba8/logo/nix-snowflake-colours.svg", "c14baa65ef2391a53188f88f726f6d392e8d66da98cb781fc876f3d21dea5067", "webp", [96, 96], "nix-package-manager-source.svg.txt", "e37b5a1c11e81496e9d46af04908951ada6babaa416d670aaae4934cce912eb2"], ["bun", "javascript-package-managers", "https://bun.sh/icon.svg", "4d3a4e667f9692ea371c5a50a91006e4150d358bf7bcdf186c7e1650dee3aa1a", "webp", [96, 96], "bun-source.svg.txt", "ee9527f42b5a8f32ffba1bdc3e1b19c6e192ff1d79ae74a0aacd180d01f9856e"], ["firefly-iii", "personal-budget-tools", "https://github.com/firefly-iii/docs/blob/310690f22e1d7c697be371c872d814189da7b746/docs/docs/images/explanation/more-information/logo/logo.png", "75aa942fd7447308e4393a417e27354414cccf1c7f13a044e7c871e3838984c6", "webp", [96, 96], "firefly-iii-source.png", "50a8ac0ea7c4d1e62489f94addcb3023094a2c586c80373ce21852e9297c483a"], ["zola", "static-site-generators", "https://github.com/getzola/zola/blob/c3a3d78dfddd34debf5254d293558e8fa045fd51/docs/static/logos/Zola-icon-cream-on-coffee.svg", "5c0064e095c5d36c231d8858bf29c4adbc07118435dd0dca29c0d04bea7b9c1c", "webp", [96, 96], "zola-source.svg.txt", "0bab391132e8db11a537d7515fdc37839dd91a5679f7a03873e2ef253dd899f9"], ["linear", "cloud-team-project-management", "https://static.linear.app/design-assets/Linear-Brand-Assets.zip?v=3", "1fb31df139bb786a3c5662bc53b3f82bd6804629fd7ea6002ec603bb6eafb113", "png", [400, 400], null, "1fb31df139bb786a3c5662bc53b3f82bd6804629fd7ea6002ec603bb6eafb113"], ["jira-cloud", "cloud-team-project-management", "https://dam-cdn.atl.orangelogic.com/AssetLink/45410c152o0q10q2c48ufq5kqt6bdps3.svg", "b799fb6256026f1e6c9de68aadb71a68947ab45a42c6870257a21b34bd7ee0df", "webp", [96, 96], "jira-cloud-source.svg.txt", "451a910fed9da502aafe309e961b5b35c75c48ac44094b06d183462569505718"], ["trello", "cloud-team-project-management", "https://dam-cdn.atl.orangelogic.com/AssetLink/13f8ek1kr51t2071yg5l2xq64688r88v.svg", "b5713fa427534fbbad6fab9c95f3784e0da30460931346e943c3715b32274d14", "webp", [96, 96], "trello-source.svg.txt", "87372b234bd28bd27fb326d086b446e161a9df413bd0c65b1c275090d108416f"], ["tablecruncher", "csv-table-tools", "https://raw.githubusercontent.com/Tablecruncher/tablecruncher/f3976392b819332b94ed35a2cbbaeba36b2172b0/assets/linux/icons/256x256/tablecruncher.png", "89a126a44a08878b2dd106871c21e0e789e3c87e1f0a3dd50c3ac00a4b9f3610", "png", [256, 256], null, "89a126a44a08878b2dd106871c21e0e789e3c87e1f0a3dd50c3ac00a4b9f3610"], ["mullvad", "vpn-clients", "https://mullvad.net/press/MullvadVPN_logo_Round_RGB_Color_positive.png", "8666507f549baa9d90537e70e65bc9e71d436fd8f32e8f1e94383b0883b2c538", "webp", [96, 96], "mullvad-source.png", "40081980d091c1e57131d27a1dcbe96360136b855eb1a331fafd9b04a2ec2df1"]];
test('verified second December 27 logo batch has exact source identity, artwork and notices',()=>{
 const notice=read('site/public/licenses/product-logos/official-icons-2026-12-27b.txt').toString();
 for(const [id,cat,source,sha,ext,[w,h],orig,origSha] of rows){
  assert.equal(sources[id],source,id);
  assert.ok(JSON.parse(read('categories/'+cat+'.json')).products.some(x=>x.id===id),id);
  const b=read('site/public/product-logos/'+id+'.'+ext);
  assert.equal(digest(b),sha,id);assert.ok(w>0&&h>0,id);
  if(ext==='png'){assert.equal(pngs[id],sha,id);assert.equal(b.readUInt32BE(16),w,id);assert.equal(b.readUInt32BE(20),h,id);}
  else{assert.equal(pngs[id],undefined,id);assert.ok(w<=96&&h<=96,id);}
  if(orig)assert.equal(digest(read('site/public/licenses/product-logos/'+orig)),origSha,id);
  assert.ok(notice.includes(source),id);
  assert.ok(read('site/public/licenses/product-logos/'+id+'.txt').includes(Buffer.from(source)),id);
 }
 assert.equal(digest(read('site/public/licenses/product-logos/tablecruncher-source.svg.txt')),'06510364629fe5002b35fe2ca4dd769f00a4976e6f8cacb174f4af3698b350ba');
 assert.equal(digest(read('site/public/licenses/product-logos/tablecruncher-GPL-3.0.txt')),'3972dc9744f6499f0f9b2dbf76696f2ae7ad8af9b23dde66d6af86c9dfb36986');
 const terms=read('site/src/pages/terms.astro').toString();
 for(const f of ['official-icons-2026-12-27b.txt','tablecruncher-source.svg.txt','tablecruncher-GPL-3.0.txt'])assert.ok(terms.includes(f),f);
});
