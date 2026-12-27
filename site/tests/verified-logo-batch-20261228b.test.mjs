import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createHash} from 'node:crypto';
const read=p=>fs.readFileSync(new URL('../../'+p,import.meta.url));
const hash=p=>createHash('sha256').update(read(p)).digest('hex');
const json=p=>JSON.parse(read(p));
const logos=json('site/src/lib/product-logo-sources.json');
const terms=read('site/src/pages/terms.astro').toString();
const records=[
  {
    "id": "firefox",
    "category": "browsers",
    "url": "https://www.mozilla.org/media/protocol/img/logos/firefox/browser/logo.svg",
    "source_file": "firefox-source.svg.txt",
    "source_sha": "f3dd297ee9ef486e0563beea279318cedc69980cb808747197cd42a311a2ba50",
    "display_sha": "91bf3e56b6012b226fcfa69c786240fd02fd0bfcf224ed0c1efb3186ac33ab03",
    "license_file": null
  },
  {
    "id": "calibre",
    "category": "ebook-readers",
    "url": "https://raw.githubusercontent.com/kovidgoyal/calibre/28c283b632e08f0a9fcfb7ccf9c0fbf2af8bf89c/resources/images/library.png",
    "source_file": "calibre-source.png",
    "source_sha": "6979533cb12bf798f7c7400490efac475d13ab858548403f0e54471d20bcde8a",
    "display_sha": "b7043f26e04fdf61e76f439131fe9785ffe1ad3507acd6cbd6b2c1f0e46f073c",
    "license_file": "calibre-GPL.txt"
  },
  {
    "id": "foliate",
    "category": "ebook-readers",
    "url": "https://raw.githubusercontent.com/johnfactotum/foliate/67b6676d3f936c5edea91d4d903385ef39dd25c0/data/com.github.johnfactotum.Foliate.svg",
    "source_file": "foliate-source.svg.txt",
    "source_sha": "e37b215fb6cfc1f887db3ceae74dfa5ad70ebda2aa1efdc6d3e1dd88ae3b241a",
    "display_sha": "01ce49b7c62f8930f1b2b5daa4689085fc259e1e9b1d1f01ef03e15d64714dfb",
    "license_file": "foliate-GPL.txt"
  },
  {
    "id": "qdirstat",
    "category": "disk-space-analyzers",
    "url": "https://raw.githubusercontent.com/shundhammer/qdirstat/18f88afecb9b8fa0c42a147b4647ce0860096cab/src/icons/qdirstat.svg",
    "source_file": "qdirstat-source.svg.txt",
    "source_sha": "39521f4ff0ea16cd51b0e9acf7d031205af95fe3cfc0e8539dafe140616fc8f0",
    "display_sha": "d287f2fe05d3d7678a71674405526e54cc1c5ef2c21a1101c0a67ae2f5e9bd65",
    "license_file": "qdirstat-GPL.txt"
  },
  {
    "id": "visidata",
    "category": "csv-table-tools",
    "url": "https://raw.githubusercontent.com/saulpw/visidata/42737ee3825e9c52bde286f26c93ec56de4862a3/visidata/desktop/icons/48x48/visidata.png",
    "source_file": "visidata-source.png",
    "source_sha": "e419e503bd7125c6193cb7c03b3295477688d739a66e9f438e30b9f7a54010c3",
    "display_sha": "41c58d837b100ce62aa2f6abbd5888a4b1eb3e7a42581dfe0aba49832f3a2652",
    "license_file": "visidata-GPL.txt"
  },
  {
    "id": "warpinator",
    "category": "nearby-file-transfer",
    "url": "https://raw.githubusercontent.com/linuxmint/warpinator/ec4983883021bc989f9ddd416810a0c8f4f14947/data/icons/hicolor/256x256/apps/org.x.Warpinator.png",
    "source_file": "warpinator-source.png",
    "source_sha": "40ba13d9ecdc9e193920a46fa298051e74f29becee2e9c7af32617dea430e412",
    "display_sha": "f7df60a71d9fb7692c64ea9eb0f217f5dbcd3c71ecf026eb72a455d3640a67b1",
    "license_file": "warpinator-GPL.txt"
  },
  {
    "id": "strawberry-music-player",
    "category": "local-music-players",
    "url": "https://raw.githubusercontent.com/strawberrymusicplayer/strawberry/9690039ea5bd502118739830e75eec7a9202d68c/data/icons/full/strawberry.png",
    "source_file": "strawberry-music-player-source.png",
    "source_sha": "1e402ced283c3cb8062a6fc58f651527abeda3cc6c8caaf5feaa927a4f0d4114",
    "display_sha": "0da642d788d232f8cce23b7094c8ab4fb147206f28276a92e0896ad3075ef2f7",
    "license_file": "strawberry-music-player-GPL.txt"
  },
  {
    "id": "audacious",
    "category": "local-music-players",
    "url": "https://raw.githubusercontent.com/audacious-media-player/audacious/17f55ed4d574705b0b7dda5e48b09cf539ce81c9/images/audacious.svg",
    "source_file": "audacious-source.svg.txt",
    "source_sha": "cd583799bd25e2fc77c0da7f6c38fb17523d3f0000887e9446222e00d51da297",
    "display_sha": "0449830f90b8814961713c214bdd562dc89da5da72d7be0e54a4ef2572567c72",
    "license_file": "audacious-BSD.txt"
  },
  {
    "id": "tiled-map-editor",
    "category": "game-level-editors",
    "url": "https://raw.githubusercontent.com/bjorn/tiled/16425af0e532cfdc64b067a6e05ffbcbe035cd45/src/tiledapp/images/scalable/tiled.svg",
    "source_file": "tiled-map-editor-source.svg.txt",
    "source_sha": "b3c11a8c48e7affc12717f6a3ef7ec609a78fd04d6e723935a17f42476cb763b",
    "display_sha": "fbe0ba8aa805c9eec6a153b6f95c7421ffe6ad02bec17aa3280088a411a8812a",
    "license_file": "tiled-map-editor-GPL.txt"
  },
  {
    "id": "gnucash",
    "category": "personal-budget-tools",
    "url": "https://raw.githubusercontent.com/Gnucash/gnucash/78dc26fddc4884c99cc494075584a668f49b5332/data/pixmaps/hicolor/scalable/apps/gnucash-icon.svg",
    "source_file": "gnucash-source.svg.txt",
    "source_sha": "da9a4de655be7d682b2130a7543804a3c865dfb948a3d22989f8219dc6dd830d",
    "display_sha": "31fa4b04d35b06fb0cd3a0250274bb03f1f15c57a87d50f51a8c66cbb46129bb",
    "license_file": "gnucash-GPL.txt"
  },
  {
    "id": "activitywatch",
    "category": "time-tracking-tools",
    "url": "https://raw.githubusercontent.com/ActivityWatch/media/a45151442aa33ed13d4fff8163bbb9b9e7636cee/logo/logo.png",
    "source_file": "activitywatch-source.png",
    "source_sha": "7110564f480d5cc900c92149c82bdf21ef96c7f988d8d89aa65baea6691e0bd4",
    "display_sha": "72460e252d4ac852681dde5e97caf12a07e5fdada5cf2509fe9394678890f6dc",
    "license_file": "activitywatch-MPL.txt"
  },
  {
    "id": "qgis",
    "category": "desktop-gis",
    "url": "https://qgis.org/styleguide/visual/qgis-icon128.png",
    "source_file": "qgis-source.png",
    "source_sha": "42170afd8121d1b7e463834d69a422cadcec7e509269c39f78e9947520ff15cd",
    "display_sha": "a441c473964e0f1745ff21f120643fae9127576641813dcf7d99603d705ed430",
    "license_file": null
  }
];
test('verified reader, file and browser marks preserve exact assets, source and terms',()=>{
 for(const r of records){
  assert.ok(json('categories/'+r.category+'.json').products.some(p=>p.id===r.id));assert.equal(logos[r.id],r.url);assert.equal(hash('site/public/product-logos/'+r.id+'.webp'),r.display_sha);assert.equal(hash('site/public/licenses/product-logos/'+r.source_file),r.source_sha);
  const notice=read('site/public/licenses/product-logos/'+r.id+'.txt').toString();assert.ok(notice.includes(r.url)&&notice.includes(r.source_sha)&&notice.includes(r.display_sha));assert.ok(terms.includes('/licenses/product-logos/'+r.id+'.txt')&&terms.includes('/licenses/product-logos/'+r.source_file));
  if(r.license_file){assert.match(read('site/public/licenses/product-logos/'+r.license_file).toString(),r.id==='audacious'?/Redistribution and use in source and binary forms/:r.id==='activitywatch'?/Mozilla Public License Version 2.0/:/GNU GENERAL PUBLIC LICENSE/);assert.ok(terms.includes(r.license_file)&&notice.includes(r.license_file));}
 }
 assert.match(terms,/The Firefox logo is a trademark of Mozilla.org in the U.S. and other countries/);
 assert.equal(hash('site/public/licenses/product-logos/calibre-preferred-source.svg.txt'),'b876a5790062dcf51a8955ef3af985076bb02996a6fae226ef3a66143f9bef8b');
 assert.equal(hash('site/public/licenses/product-logos/activitywatch-preferred-source.svg.txt'),'bac76ed64d94b5f7572027555a48832f32567c4547c6198c476f26269cd52beb');
 assert.ok(terms.includes('activitywatch-preferred-source.svg.txt'));
 assert.equal(hash('site/public/licenses/product-logos/qgis-official-vector.svg.txt'),'444493c27d9b770b4bad41c35d75376104800d9906f0b747d5f9383fc2292326');
 assert.ok(terms.includes('https://qgis.org/')&&terms.includes('qgis-official-vector.svg.txt')&&terms.includes('The QGIS mark is attributed to the QGIS project'));
 assert.ok(terms.includes('calibre-preferred-source.svg.txt')&&terms.includes('calibre-render-logo.py.txt'));
});
