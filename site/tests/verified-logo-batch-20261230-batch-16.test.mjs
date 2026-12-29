import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
const read=p=>readFileSync(new URL('../../'+p,import.meta.url));
const hash=p=>createHash('sha256').update(read(p)).digest('hex');
const logos=JSON.parse(read('site/src/lib/product-logo-sources.json'));
const pngs=JSON.parse(read('site/src/lib/product-logo-original-png.json'));
const base='site/public/licenses/product-logos/';
const records=[
  {
    "id": "openvox",
    "category": "host-configuration-management",
    "url": "https://github.com/voxpupuli/logos/blob/ed3a699ccea26916d70739a1bc1e90a1539ff0da/images/OpenVox/Black/openvox_bildmarke/openvox_bildmarke.svg",
    "display_sha": "9ddbea79acac4a757c6bc6944a80016b6a9a89d616b1f86dab89d927c9c72655",
    "extras": [
      {
        "file": "openvox-source.svg.txt",
        "sha": "7cb6e5171c27492c40508be6e675af1478b44106b7b76a4605c9f108c1a37746"
      },
      {
        "file": "openvox-artwork-license.html.txt",
        "sha": "11336c7bdcdd3f9dc47e32cab402b480cbbcaeebaad7f74a7e25b8b99eddd8e1"
      },
      {
        "file": "openvox-CC-BY-SA-4.0.txt",
        "sha": "28a9529c7d0bb4dc51f4bf5c116a3d16ef247a052f7591466768ddf563fd1cf5"
      }
    ],
    "width": 96,
    "height": 96
  },
  {
    "id": "wiremock",
    "category": "api-mocking-tools",
    "url": "https://github.com/wiremock/community/blob/257681f0ccb4daf8495e458e53b7380e67302b62/logo/1_WireMock_Logo.png",
    "display_sha": "ff7af8f6e69e8f5e28e13bd9be7a04fcbf023a1a668d9bcfd2008b3af5869943",
    "extras": [
      {
        "file": "wiremock-source.png",
        "sha": "508d837016b44611946875f33042c4c7bf213dc68f6457e4227f4b6c8f09d633"
      },
      {
        "file": "wiremock-CC0-1.0.txt",
        "sha": "a2010f343487d3f7618affe54f789f5487602331c0a8d03f49e9a7c547cf0499"
      },
      {
        "file": "wiremock-artwork-readme.txt",
        "sha": "56e71dfa1fdb3f08e23ec55d5338272cda503e5d1d636fe738a57260a9a4854b"
      }
    ],
    "width": 96,
    "height": 96
  },
  {
    "id": "kluctl",
    "category": "kubernetes-gitops",
    "url": "https://github.com/kluctl/kluctl/blob/2ba800882410213364314ebe650f43937ff90111/logo/kluctl.svg",
    "display_sha": "7089cb1085a8d7ef2661fcd96838988f88599855357c383b404d862ab5ff66c7",
    "extras": [
      {
        "file": "kluctl-source.svg.txt",
        "sha": "63018cc380f88cb2638eb472080fc05d660f49da1c21b558f9096753c2af0614"
      },
      {
        "file": "kluctl-artwork-license.txt",
        "sha": "5c44591293fb6843d21014a262d5f275b6e7c34a8f00826d33f76ba8fca4c21e"
      }
    ],
    "width": 96,
    "height": 96
  },
  {
    "id": "windmill",
    "category": "workflow-automation",
    "url": "https://www.windmill.dev/img/brand/logos/windmill-logo-primary.svg",
    "display_sha": "c36118e48179a2bfa63eb2a6ce8b62ce6a12f14d3a5c3377b57615db999b849f",
    "extras": [],
    "width": 96,
    "height": 96
  },
  {
    "id": "zoho-crm",
    "category": "crm-tools",
    "url": "https://www.zoho.com/sites/zweb/images/brandingkit/product-icons.zip",
    "display_sha": "78f0f122470723df48848fd3e38dc307b24d7c2220b3ee81686826679297ca96",
    "extras": [],
    "width": 96,
    "height": 96
  },
  {
    "id": "midjourney",
    "category": "ai-image-workflows",
    "url": "https://docs.midjourney.com/hc/article_attachments/32084281099149",
    "display_sha": "dcf92350c38bbc0c47171948b5db5742fee85aa73bfd49a19d68d0517978f1ce",
    "extras": [],
    "width": 96,
    "height": 96
  }
];
test('batch 16 source mapping, artwork bytes and central notices',()=>{
 const aggregate=read(base+'official-icons-2026-12-30-batch-16.txt').toString();
 const terms=read('site/src/pages/terms.astro').toString();
 assert.ok(terms.includes('official-icons-2026-12-30-batch-16.txt'));
 for(const notice of ['Romain Tartière','André Ringel','Kluctl project','Zoho and Zoho CRM are trademarks','Midjourney is a trademark of Midjourney, Inc. We are not endorsed by or affiliated with Midjourney, Inc.']) assert.ok(terms.includes(notice));
 for(const r of records){
  assert.equal(logos[r.id],r.url); assert.equal(pngs[r.id],undefined);
  assert.ok(JSON.parse(read('categories/'+r.category+'.json')).products.some(p=>p.id===r.id));
  assert.equal(hash('site/public/product-logos/'+r.id+'.webp'),r.display_sha);
  const note=read(base+r.id+'.txt').toString();
  for(const v of [r.url,r.display_sha]){assert.ok(note.includes(v));assert.ok(aggregate.includes(v));}
  for(const x of r.extras){assert.equal(hash(base+x.file),x.sha);assert.ok(note.includes(x.file));assert.ok(aggregate.includes(x.sha));}
 }
});
