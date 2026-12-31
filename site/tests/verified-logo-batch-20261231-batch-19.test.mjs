import { test } from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
const read=p=>readFileSync(new URL('../../'+p,import.meta.url));
const logos=JSON.parse(read('site/src/lib/product-logo-sources.json'));
const records = [
  {
    "id": "mongodb",
    "category": "document-databases",
    "source": "https://images.contentstack.io/v3/assets/blt7151619cb9560896/blt8d2881fd93f3787c/69bd6abdd4ee4e25b6d09f35/MongoDBLeaf1.png",
    "rights": "https://www.mongodb.com/legal/trademark-usage-guidelines",
    "asset_sha256": "17091a5c73970339476b2a5cec5bfc323c79c4cd2d4934dfb71f8f55873167a8",
    "size": [
      128,
      128
    ]
  },
  {
    "id": "nextcloud",
    "category": "file-sync",
    "source": "https://raw.githubusercontent.com/nextcloud/promo/e0dcbbb1d12fb79da355e536bfd961c9e108fee4/nextcloud-icon.svg",
    "rights": "https://nextcloud.com/trademarks/",
    "asset_sha256": "d90db1b4fceeaaca32f359e5bc001544a6147ba8c23a03b71801a76efef44c83",
    "size": [
      128,
      128
    ]
  }
];
test('batch 19 uses original product marks and notices',()=>{
 for(const r of records) {
  assert.ok(JSON.parse(read('categories/'+r.category+'.json')).products.some(p=>p.id===r.id),r.id);
  assert.equal(logos[r.id],r.source);
  const b=read('site/public/product-logos/'+r.id+'.webp');
  assert.equal(createHash('sha256').update(b).digest('hex'),r.asset_sha256);
  assert.ok(b.length<=24*1024);
  const note=read('site/public/licenses/product-logos/'+r.id+'.txt').toString();
  assert.ok(note.includes(r.source)&&note.includes(r.rights)&&note.includes(r.asset_sha256));
 }
});
test('registered marks are attributed on the central terms page and notice is separate',()=>{
 const terms=read('site/src/pages/terms.astro').toString();
 assert.ok(terms.includes('/licenses/product-logos/mongodb.txt') && terms.includes('/licenses/product-logos/nextcloud.txt'));
 const logo=read('site/src/components/ProductLogo.astro').toString();
 assert.ok(logo.includes('registeredLeaf && <span class="product-logo-registration">®</span>'));
});
