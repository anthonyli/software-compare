import { test } from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
const read=p=>readFileSync(new URL('../../'+p,import.meta.url));
const logos=JSON.parse(read('site/src/lib/product-logo-sources.json'));
const records = [
  {
    "id": "mimestream",
    "category": "email-clients",
    "source": "https://cdn.mimestream.com/website/press_kit.zip",
    "rights": "https://mimestream.com/",
    "asset_sha256": "9c72f3668938f31bb1400e8f3a86dbe3bf4dece786934e285a8283c9895d6f26",
    "size": [
      128,
      128
    ]
  },
  {
    "id": "recraft",
    "category": "ai-image-workflows",
    "source": "https://www.dropbox.com/scl/fi/2zei1mcz58oeat53u8xk0/Recraft_pr_assets.zip?dl=0&e=1&rlkey=slpc98pjwk99np74ul17st1fk",
    "rights": "https://www.recraft.ai/press-releases",
    "asset_sha256": "47ff64572d23b6125548599cbd9ff00869fc0aab6f3f50a74ff9e8a88fbc9cf0",
    "size": [
      128,
      128
    ]
  },
  {
    "id": "energiza",
    "category": "mac-battery-tools",
    "source": "https://appgineers.de/energiza/files/press-kit.zip",
    "rights": "https://appgineers.de/energiza/",
    "asset_sha256": "9d70cd685b293c0c9282c0c77de5f1a779d27389c9edcb6da2a7191434dd2fdf",
    "size": [
      128,
      128
    ]
  },
  {
    "id": "make",
    "category": "workflow-automation",
    "source": "https://www.make.com/make-app-icon.zip",
    "rights": "https://www.make.com/press",
    "asset_sha256": "7d7849160b4695f854da30ec18f2d869f49784a095e357f3d62631ec89cbb1de",
    "size": [
      128,
      128
    ]
  },
  {
    "id": "ticktick",
    "category": "task-management-tools",
    "source": "https://download.ticktick.app/download/press.zip",
    "rights": "https://ticktick.com/",
    "asset_sha256": "da0bc79321edd5e36c35eec40a9cb81c03bc4c95db4c342881ae0d85b79c9edf",
    "size": [
      128,
      128
    ]
  },
  {
    "id": "astro",
    "category": "static-site-generators",
    "source": "https://astro.build/assets/press/astro-icon-dark.png",
    "rights": "https://astro.build/press/",
    "asset_sha256": "b7c34023b76e35e25f15c37bef60c210832d1e72264ddee87083ddfaa2006c3d",
    "size": [
      128,
      128
    ]
  },
  {
    "id": "qdrant",
    "category": "vector-databases",
    "source": "https://qdrant.tech/brand-kit/brand-assets/logo/qdrant-brandmark-primary.svg",
    "rights": "https://qdrant.tech/brand-resources/",
    "asset_sha256": "c85fd4cf6dda9f8ae4921c69334b6aeaf61cb1a7cf51c12547e2f4eb3ce02db3",
    "size": [
      128,
      128
    ]
  },
  {
    "id": "bifrost-gateway",
    "category": "ai-api-gateways",
    "source": "https://www.getmaxim.ai/brand-assets/bifrost-icon-primary.svg",
    "rights": "https://www.getmaxim.ai/brand-assets",
    "asset_sha256": "3dbd7c9db91365fee7b45706be462535aa9912abed9d1397764ea09c4142fa52",
    "size": [
      128,
      128
    ]
  },
  {
    "id": "thunderbird",
    "category": "email-clients",
    "source": "https://www.mozilla.org/media/img/logos/thunderbird/logo-thunderbird.121e9c0fed45.svg",
    "rights": "https://www.mozilla.org/en-US/foundation/trademarks/policy/",
    "asset_sha256": "2e79f55dabd3a0eb365d2932d619a9ef28de98d9354fec1132714348de0cc795",
    "size": [
      128,
      128
    ]
  },
  {
    "id": "evidence",
    "category": "business-intelligence",
    "source": "https://raw.githubusercontent.com/evidence-dev/media-kit/371cdc3d36f8b92f92ac41c058dfcac2d8232ab5/png/logo-square-black-on-transparent.png",
    "rights": "https://github.com/evidence-dev/media-kit",
    "asset_sha256": "3b1fc3abf1e99da5d55f6d38c1ff5754b9d3654fe161b9471ccac6b506ea1d00",
    "size": [
      128,
      128
    ]
  },
  {
    "id": "eleventy",
    "category": "static-site-generators",
    "source": "https://raw.githubusercontent.com/FortAwesome/Font-Awesome/41cfe644047fc3a4c49c22acc721cacc3e1021fe/svgs/brands/eleventy.svg",
    "rights": "https://fontawesome.com/license/free",
    "asset_sha256": "c6e482caa0e1b9a7bddc288a019e2a82b9b149231349282f01c3c95f8b08ab40",
    "size": [
      128,
      128
    ]
  },
  {
    "id": "msw",
    "category": "api-mocking-tools",
    "source": "https://mswjs.io/logo.svg",
    "rights": "https://source.mswjs.io/branding",
    "asset_sha256": "68f3165916c7e99e73950027940a5c2e1d30bf6fb4271ddd76288dc591b55875",
    "size": [
      128,
      128
    ]
  }
];
test('batch 18 uses exact official product marks and notices',()=>{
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
test('Thunderbird attribution is on the central terms page and the trademark-list artwork is preserved',()=>{
 const terms=read('site/src/pages/terms.astro').toString();
 assert.ok(terms.includes('The Thunderbird logo is a trademark of Mozilla.org'));
 assert.ok(terms.includes('/licenses/product-logos/thunderbird.txt'));
 assert.equal(createHash('sha256').update(read('site/public/licenses/product-logos/thunderbird-source.svg.txt')).digest('hex'),'efbc3bd5953a3ebaac1e948a8e11abc6b77a2c2720abda7b6f17429fce6136d2');
});

test('Eleventy source preserves the original Font Awesome attribution',()=>{
 assert.equal(createHash('sha256').update(read('site/public/licenses/product-logos/eleventy-source.svg.txt')).digest('hex'),'fdc9eb472670bae6225bab5fac8c2193a970bc0ff41863b551589957e1c9b3ea');
 assert.ok(read('site/src/pages/terms.astro').toString().includes('/licenses/product-logos/eleventy.txt'));
});
