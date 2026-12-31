import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
const read=p=>readFileSync(new URL('../../'+p,import.meta.url));
const json=p=>JSON.parse(read(p));
const records=[
  {
    "id": "xmake",
    "category": [
      "native-build-tools"
    ],
    "dimensions": [
      256,
      256
    ],
    "source": "https://xmake.io/assets/img/logo.png",
    "sha256": "d2c6d9cad231b7deee2bc73ec5bfc58de24b32e6910773df538c9bb98984efad"
  },
  {
    "id": "victoriametrics",
    "category": [
      "infrastructure-metrics-monitoring",
      "time-series-databases"
    ],
    "dimensions": [
      404,
      466
    ],
    "source": "https://github.com/VictoriaMetrics/VictoriaMetrics/blob/master/VM_logo.zip",
    "sha256": "f1c040d1c058e8f04305f422550d68c19f730469382be0cad95128393eb4c271"
  },
  {
    "id": "pulumi",
    "category": [
      "infrastructure-as-code"
    ],
    "dimensions": [
      1024,
      1024
    ],
    "source": "https://brand.pulumi.com/pulumi-brand-assets.zip",
    "sha256": "80fd35de547722ba77c59128a6aadee923e9eaea3b727e14e6f621ea79f1b549",
    "href": "https://www.pulumi.com/"
  },
  {
    "id": "ag2",
    "category": [
      "agent-development-frameworks"
    ],
    "dimensions": [
      64,
      64
    ],
    "source": "https://raw.githubusercontent.com/ag2ai/brand-assets/2fffc84eb4b0b2899023f6d0872dffec6d1bda4b/logos/AG2_64x64_Black.png",
    "sha256": "9fdae3548c36ebde4958312503944d30a0f4bb884845e148fbec11c891d91843"
  }
];
test('batch 21 original candidate graphics retain exact sources, dimensions, rights and links',()=>{
 const sources=json('site/src/lib/product-logo-sources.json'), originals=json('site/src/lib/product-logo-original-png.json'), links=json('site/src/lib/product-logo-official-links.json');
 const terms=read('site/src/pages/terms.astro').toString();
 for(const row of records){
  for(const cat of row.category)assert.ok(json('categories/'+cat+'.json').products.some(p=>p.id===row.id),row.id);
  assert.equal(sources[row.id],row.source,row.id);
  assert.equal(originals[row.id],row.sha256,row.id);
  const img=read('site/public/product-logos/'+row.id+'.png');
  assert.equal(createHash('sha256').update(img).digest('hex'),row.sha256,row.id);
  assert.deepEqual([img.readUInt32BE(16),img.readUInt32BE(20)],row.dimensions,row.id);
  const notice=read('site/public/licenses/product-logos/'+row.id+'.txt').toString();
  for(const value of [row.source,row.sha256])assert.ok(notice.includes(value),row.id);
  assert.ok(terms.includes('/licenses/product-logos/'+row.id+'.txt'),row.id);
  if(row.href){assert.equal(links[row.id].href,row.href);assert.equal(links[row.id].treatment,'pulumi-icon');}
  else assert.equal(links[row.id],undefined);
 }
 assert.ok(read('site/public/licenses/product-logos/xmake-license.txt').toString().includes('Attribution-NoDerivatives 4.0'));
 assert.ok(read('site/public/licenses/product-logos/ag2-license.txt').toString().includes('Apache License'));
 assert.ok(read('site/public/licenses/product-logos/pulumi.txt').toString().includes('pulumi-icon-square-light.png'));
});

test('OpenJS official homepage-linked logos keep the original shapes and require trademark notices',()=>{
 const sources=json('site/src/lib/product-logo-sources.json'), links=json('site/src/lib/product-logo-official-links.json');
 const term=read('site/src/pages/terms.astro').toString();
 for(const [id,cat,href,originalHash,displayHash] of [
  ['mocha','javascript-unit-testing','https://mochajs.org/','3a09344d53b86f519b26fd969efb8025c73414948abd26705f88f3dea3c23807','74dff5ac15931fd617f21cc93292e4292ddea7edd087e24755ed2cf2c96bc210'],
  ['webdriverio','web-e2e-testing','https://webdriver.io/','dc83fe8640ff8a2f156c094504dec814e6ee7bba20bdc69ba51abf5ddd329f02','4fb9996c888c2e7565ac0b512070a1f2d5d2422a92af636c8116592de2ff74d1']
 ]){
  assert.ok(json('categories/'+cat+'.json').products.some(p=>p.id===id));
  assert.equal(links[id].href,href);
  assert.equal(links[id].treatment,'openjs-trademark');
  assert.equal(createHash('sha256').update(read('site/public/licenses/product-logos/'+id+'-original.svg')).digest('hex'),originalHash);
  assert.equal(createHash('sha256').update(read('site/public/product-logos/'+id+'.webp')).digest('hex'),displayHash);
  const notice=read('site/public/licenses/product-logos/'+id+'.txt').toString();
  for(const value of [sources[id],href,originalHash,displayHash,'OpenJS Foundation','https://trademark-policy.openjsf.org/','™'])assert.ok(notice.includes(value),id);
  assert.ok(term.includes('/licenses/product-logos/'+id+'.txt'));
 }
 assert.ok(term.includes('logos are trademarks of the OpenJS Foundation'));
});

test('official Starlight standalone logo links to its own project with sufficient clearance',()=>{
 const sources=json('site/src/lib/product-logo-sources.json'), links=json('site/src/lib/product-logo-official-links.json');
 const source='https://github.com/withastro/starlight/blob/e83606a0f1a3bb1960c435b14df9d269e1cd1fca/packages/starlight/src/components-internals/Icons.ts';
 assert.ok(json('categories/documentation-site-generators.json').products.some(p=>p.id==='starlight'));
 assert.equal(sources.starlight,source);
 assert.equal(links.starlight.href,'https://starlight.astro.build/');
 assert.equal(links.starlight.treatment,'starlight-icon');
 assert.equal(createHash('sha256').update(read('site/public/licenses/product-logos/starlight-original.svg')).digest('hex'),'708ecab31f0b7ba706fc0586db10862120e999c4c26a06ae598f0408426b089f');
 assert.equal(createHash('sha256').update(read('site/public/product-logos/starlight.webp')).digest('hex'),'df90fc70b02b0783b87da05633d0733e9fa2f0bd42efe159d0989705e44d8207');
 const notice=read('site/public/licenses/product-logos/starlight.txt').toString();
 for(const v of [source,'https://starlight.astro.build/components/icons/','32629141dd6dabbf2ff54e4217aa6130f8efd239','MIT','https://astro.build/press/'])assert.ok(notice.includes(v));
 assert.ok(read('site/public/licenses/product-logos/starlight-license.txt').toString().includes('Copyright (c) 2023 [Astro contributors]'));
 assert.ok(read('site/src/pages/terms.astro').toString().includes('/licenses/product-logos/starlight.txt'));
});

test('Apache bRPC retains exact original dark-navbar artwork and direct ASF project link',()=>{
 const sources=json('site/src/lib/product-logo-sources.json'),links=json('site/src/lib/product-logo-official-links.json');
 const source='https://github.com/apache/brpc-website/blob/acb05b80b527ef932cfebc0a120a6cfea2e6a5be/assets/icons/logo.svg';
 assert.ok(json('categories/rpc-frameworks.json').products.some(p=>p.id==='apache-brpc'));
 assert.equal(sources['apache-brpc'],source);
 assert.equal(links['apache-brpc'].href,'https://brpc.apache.org/');
 assert.equal(links['apache-brpc'].treatment,'brpc-navbar');
 assert.equal(createHash('sha256').update(read('site/public/licenses/product-logos/apache-brpc-original.svg')).digest('hex'),'0171c2ccab751dad6df37ec91fa0c8387ef781fa57137cc31da5398b6313a25a');
 assert.equal(createHash('sha256').update(read('site/public/product-logos/apache-brpc.webp')).digest('hex'),'52dab5ca4308f450113a5d8c4e8934bd6310a23f69ca4ebac7b2e445b76d9c34');
 const notice=read('site/public/licenses/product-logos/asf-project-links.txt').toString();
 for(const v of [source,'https://brpc.apache.org/','2b55de1cd83e0dbc74448f945c2a785208effe48','#151f35','https://www.apache.org/foundation/marks/faq/'])assert.ok(notice.includes(v));
});

const cncfrecords=[
  {
    "id": "harbor",
    "name": "Harbor",
    "category": "artifact-registries",
    "source": "https://github.com/cncf/artwork/blob/main/projects/harbor/icon/color/harbor-icon-color.svg",
    "href": "https://goharbor.io/",
    "blob": "682254c303a60186ffeb63a165a5481e6926e7e4",
    "originalSha": "874d9348f306fddadc620f3029ab62545ac1054c53f7acf41e4b862a123d8391",
    "displaySha": "29c99fb8c7d0cc7067f41730a786d9b1e4b39bf31af2ae8a72232ea3c998fc32",
    "dimensions": [
      191,
      192
    ]
  },
  {
    "id": "jaeger",
    "name": "Jaeger",
    "category": "distributed-tracing",
    "source": "https://github.com/cncf/artwork/blob/main/projects/jaeger/icon/color/jaeger-icon-color.svg",
    "href": "https://www.jaegertracing.io/",
    "blob": "21ea678fdce7fd84e2fb58f184030fbae099921b",
    "originalSha": "8a0405c39367a378e9e2626dbd1a5c13a613f9e148cb2360c094ccc50c348ae1",
    "displaySha": "85842254caa479b4371a21839c9299e5267a09abc9e2f89d91e245482f3a0aec",
    "dimensions": [
      168,
      192
    ]
  },
  {
    "id": "nats-server",
    "name": "NATS",
    "category": "message-brokers",
    "source": "https://github.com/cncf/artwork/blob/main/projects/nats/icon/color/nats-icon-color.svg",
    "href": "https://nats.io/",
    "blob": "4a44b41a78d19c5e89f09e472ed7474e6b027321",
    "originalSha": "aeac64fac2ef4226a921508afc8097bd6300cdc9361779acdd19ec650a961992",
    "displaySha": "5920e35f91d96ecbe605ce21e47eb61251ef6571f98718f978b58a174587a9bd",
    "dimensions": [
      185,
      192
    ]
  },
  {
    "id": "keycloak",
    "name": "Keycloak",
    "category": "identity-platforms",
    "source": "https://github.com/cncf/artwork/blob/main/projects/keycloak/icon/color/keycloak-icon-color.svg",
    "href": "https://www.keycloak.org/",
    "blob": "44798d21c8b9bba777d6daefea655d5447bc0f5f",
    "originalSha": "488472bcd75c7cfe6442c8f2248cf0d7cb57d3faed00be9b59e1744a8cbd2ad2",
    "displaySha": "45e4e93da738fe24aa721ee91bce358fb56f9c1213eb44b66ff484f2583bc2c9",
    "dimensions": [
      192,
      173
    ]
  }
];
test('CNCF official project icons preserve source, marks and exact independent homepage links',()=>{
 const sources=json('site/src/lib/product-logo-sources.json'), links=json('site/src/lib/product-logo-official-links.json'), term=read('site/src/pages/terms.astro').toString();
 for(const r of cncfrecords){
  assert.ok(json('categories/'+r.category+'.json').products.some(p=>p.id===r.id));
  assert.equal(sources[r.id],r.source);
  assert.equal(links[r.id].href,r.href);
  assert.equal(links[r.id].treatment,'lf-trademark');
  assert.equal(createHash('sha256').update(read('site/public/licenses/product-logos/'+r.id+'-original.svg')).digest('hex'),r.originalSha);
  assert.equal(createHash('sha256').update(read('site/public/product-logos/'+r.id+'.webp')).digest('hex'),r.displaySha);
  const notice=read('site/public/licenses/product-logos/'+r.id+'.txt').toString();
  for(const v of [r.source,r.href,r.blob,r.name+'™','https://www.linuxfoundation.org/legal/trademark-usage','https://www.linuxfoundation.org/legal/trademarks'])assert.ok(notice.includes(v),r.id);
  assert.ok(term.includes('/licenses/product-logos/'+r.id+'.txt'),r.id);
 }
});
