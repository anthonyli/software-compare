import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
const read = p => readFileSync(new URL('../../' + p, import.meta.url));
const sources = JSON.parse(read('site/src/lib/product-logo-sources.json'));
const records = [
  {
    "id": "textexpander",
    "category": "text-expansion-tools",
    "source": "https://textexpander.com/wp-content/uploads/2017/02/icon_TextExpander512.png",
    "rights": "https://textexpander.com/press",
    "asset_sha256": "b67f1c634715cf37320a85783b1dec61dd1a3ce40ef821b9495d1826131f27b5",
    "size": [
      128,
      128
    ]
  },
  {
    "id": "typinator",
    "category": "text-expansion-tools",
    "source": "https://storage.ergonis.com/media/press/TypinatorMediaKit.zip",
    "rights": "https://ergonis.com/en/press/",
    "asset_sha256": "e9e8f4ab5b0a9d3867f7e1672a1ec130740f587fde13d5a8d59b6b40f54f242d",
    "size": [
      128,
      128
    ]
  },
  {
    "id": "nektony-duplicate-file-finder",
    "category": "duplicate-file-finders",
    "source": "https://nektony.com/downloads/presskits/press-kit_duplicate-file-finder.zip",
    "rights": "https://nektony.com/contacts",
    "asset_sha256": "f974963532f61abb9281860548fe2c5ac313be7670d90ccfbcd96d1202b8bbab",
    "size": [
      128,
      128
    ]
  },
  {
    "id": "todoist",
    "category": "task-management-tools",
    "source": "https://www.todoist.com/brand-assets/todoist-logo.zip",
    "rights": "https://www.todoist.com/press",
    "asset_sha256": "97da20b5c65198f100e3912b9de11f373416957c6e93048c523cd1602067903e",
    "size": [
      128,
      128
    ]
  },
  {
    "id": "pixaki",
    "category": "pixel-art-editors",
    "source": "https://pixaki.com/downloads/pixaki-press-kit.zip",
    "rights": "https://pixaki.com/",
    "asset_sha256": "7247fc5f6d34f892586628b68dbc39806afcc48a52132771a43f630e71e34322",
    "size": [
      128,
      128
    ]
  },
  {
    "id": "litellm",
    "category": "ai-api-gateways",
    "source": "https://cdn.prod.website-files.com/69eb241da3f923869c226875/6abe9abcdc0377fee91f4f82_litellm-monogram-blue.png",
    "rights": "https://www.litellm.ai/brand-assets",
    "asset_sha256": "d95e66eb93a3486050fbb3cbaa3446973f363a1003f8e305f1c26cd2153163ad",
    "size": [
      128,
      128
    ]
  },
  {
    "id": "zipkin",
    "category": "distributed-tracing",
    "source": "https://raw.githubusercontent.com/openzipkin/openzipkin.github.io/f9db64a57853dacaa63041ddde0cc9fd2415826f/public/img/logo_png/zipkin_symbol.png",
    "rights": "https://zipkin.io/pages/community.html",
    "asset_sha256": "d0387611d4607db498bc9c1ca254256f39c7b4d982512968efcdb7e8f64d9cd8",
    "size": [
      128,
      128
    ]
  },
  {
    "id": "krename",
    "category": "batch-file-renamers",
    "source": "https://raw.githubusercontent.com/KDE/breeze-icons/09b2fd2f32c284d23bc94c802772ebb97eab5706/icons/apps/48/krename.svg",
    "rights": "https://github.com/KDE/breeze-icons/blob/09b2fd2f32c284d23bc94c802772ebb97eab5706/COPYING-ICONS",
    "asset_sha256": "0674dfc10d0166d0f36986a57ea84593976569f2c59d1320f01b80340654607f",
    "size": [
      128,
      128
    ]
  },
  {
    "id": "coderabbit",
    "category": "ai-code-review",
    "source": "https://www.coderabbit.ai/content/assets/icon-on-light-backgrounds-media.png",
    "rights": "https://www.coderabbit.ai/press-kit",
    "asset_sha256": "8315321a04b14e26d5f39fe5592d6494bc5681b6ff29d3c60193609a5c2e2545",
    "size": [
      128,
      128
    ]
  },
  {
    "id": "netbird",
    "category": "private-overlay-networks",
    "source": "https://netbird.io/media/press/netbird-logomark-orange.png",
    "rights": "https://netbird.io/press",
    "asset_sha256": "2f98c09d7d7d2d9ef09b4ed245a4ff127d37a86f0a3565ec2585604f56bf56f7",
    "size": [
      128,
      128
    ]
  },
  {
    "id": "scylladb",
    "category": "wide-column-databases",
    "source": "https://www.scylladb.com/wp-content/smush-webp/scylladb-logo-vertical-1100x845.png.webp",
    "rights": "https://www.scylladb.com/media-kit/",
    "asset_sha256": "7aede1b98e8c9d423855ab4f11cdcd88123d1edde96d5b4cb3ead57a35cda98a",
    "size": [
      1100,
      845
    ]
  }
];
test('batch 17 uses exact official product marks and notices', () => {
  for(const r of records) {
    assert.ok(JSON.parse(read('categories/'+r.category+'.json')).products.some(p=>p.id===r.id),r.id);
    assert.equal(sources[r.id],r.source);
    const b=read('site/public/product-logos/'+r.id+'.webp');
    assert.equal(createHash('sha256').update(b).digest('hex'), r.asset_sha256);
    assert.ok(b.length <= 24*1024);
    const note=read('site/public/licenses/product-logos/'+r.id+'.txt').toString();
    assert.ok(note.includes(r.source) && note.includes(r.rights) && note.includes(r.asset_sha256));
  }
  assert.equal(createHash('sha256').update(read('site/public/licenses/product-logos/krename-source.svg.txt')).digest('hex'), 'afbfe4b70400856cbdc949d5f3b88c633bab89899904c7058aa18be8e6c79bfb');
  assert.equal(createHash('sha256').update(read('site/public/licenses/product-logos/breeze-copying-icons-lgpl-3.txt')).digest('hex'), '38db4d88ea3a691d6a43bf016339b55eb8b367dd7e4cb39bd8cfaa36779a6e77');
  const n=JSON.parse(read('categories/private-overlay-networks.json')).products.find(p=>p.id==='netbird');
  assert.equal(n.name,'Netbird');
  assert.ok(n.sources.includes('https://netbird.io/press'));
  assert.match(read('site/public/licenses/product-logos/zipkin-Apache-2.0.txt').toString(),/Apache License/);
});
