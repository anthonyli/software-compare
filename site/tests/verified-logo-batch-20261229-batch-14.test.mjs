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
    "id": "manim-community",
    "category": "programmatic-video",
    "url": "https://docs.manim.community/en/stable/_images/ManimCELogo-1.png",
    "extension": "webp",
    "display_sha": "62c9b018eab1f637a97cd6609cce9b8f97bc4ac462bab7c7c8675b6249d3a4a7",
    "extras": [
      {
        "file": "manim-community-source.png",
        "sha": "66514e1724f9abb3f4e9faa69e886dee8616a9511c5986f0ce94c730b279632c"
      },
      {
        "file": "manim-community-MIT.txt",
        "sha": "78e87bb648bdf08c827dd398a11e29cbdf74c3203969d3738dba3eb09d5c2022"
      }
    ],
    "width": 96,
    "height": 96
  },
  {
    "id": "freeplane",
    "category": "mind-mapping-tools",
    "url": "https://raw.githubusercontent.com/freeplane/freeplane/master/freeplane_framework/script/freeplane.svg",
    "extension": "webp",
    "display_sha": "c42a2408c018f5122b868bbd799e6c4598f2914269230a08beea86630c1156c2",
    "extras": [
      {
        "file": "freeplane-source.svg.txt",
        "sha": "bf3030232683eee456f07bfd9db1e819537a7a237bc6c7f049d3c6b344d807cb"
      },
      {
        "file": "freeplane-GPL-2.0.txt",
        "sha": "ab15fd526bd8dd18a9e77ebc139656bf4d33e97fc7238cd11bf60e2b9b8666c6"
      }
    ],
    "width": 96,
    "height": 96
  },
  {
    "id": "mermaid",
    "category": "diagrams-as-code",
    "url": "https://raw.githubusercontent.com/mermaid-js/mermaid/f5bd1e08098fa688ef889e73c8b06696e75e62d8/docs/public/favicon.svg",
    "extension": "webp",
    "display_sha": "dde768e647d0883a0d63b87d62902936dd93d733fd901abc5b1775a3dadc1d4a",
    "extras": [
      {
        "file": "mermaid-source.svg.txt",
        "sha": "9f9f532d7d58439c63bd57069d708fc281765165b912719b9629a0f783a545c4"
      },
      {
        "file": "mermaid-MIT.txt",
        "sha": "ec9fb67dcb25eccc416ed56e1aab819222c805a2a4bfe4cb19e7556bf2ffde80"
      }
    ],
    "width": 96,
    "height": 96
  },
  {
    "id": "scoop",
    "category": "desktop-package-managers",
    "url": "https://raw.githubusercontent.com/ScoopInstaller/scoopinstaller.github.io/335d043bd4abf953ce549d0e02c9cce9683fa2e3/public/logo/scoop.svg",
    "extension": "webp",
    "display_sha": "f3df999583e4e55956471dc33a597f0264cf342217fd39075f2a563fb8ace01c",
    "extras": [
      {
        "file": "scoop-source.svg.txt",
        "sha": "22258bb2b35e676bd7b6be0394ac3dfbf56e69aa23372ab0e7b7bbb5c4f186fe"
      },
      {
        "file": "scoop-MIT.txt",
        "sha": "f908aad06cf1b6626db8b7393409b9638dc35ba9e86eaa4b94a5db092fd66949"
      }
    ],
    "width": 96,
    "height": 96
  },
  {
    "id": "pi-hole",
    "category": "self-hosted-dns",
    "url": "https://wp-cdn.pi-hole.net/wp-content/uploads/2016/12/Vortex-R.png",
    "extension": "webp",
    "display_sha": "cc88cc89859d3b279823497922a2e8404284ffa39c3521fc3ad62313d5ceaf78",
    "extras": [
      {
        "file": "pi-hole-source.png",
        "sha": "2495d1cd346738f5d81ab0ce8c5eb17214d14f37970e1e02e6719f4a81e5b345"
      },
      {
        "file": "pi-hole-MIT.txt",
        "sha": "14c335de044b52b6de376af8e6895051bca667a319008dfe2fa0eda60c13fd86"
      }
    ],
    "width": 96,
    "height": 96
  },
  {
    "id": "macports",
    "category": "desktop-package-managers",
    "url": "https://raw.githubusercontent.com/macports/macports-www/ce1b2a9e1b20885b8c0f24e136014ecb8eea9f44/img/macports-avatar.svg",
    "extension": "webp",
    "display_sha": "4aa75c0fd8eb257b1215cbf0cff1face882185bcf5b8c742886c800d4d5df853",
    "extras": [
      {
        "file": "macports-source.svg.txt",
        "sha": "1278f9aee9fb49b32dd35625419ea67b6af24f98bdd96f385e473948967a35dc"
      },
      {
        "file": "macports-BSD-3-Clause.txt",
        "sha": "45cba794fdc0095f2bb3ed1bc5cb51962c17225f843a6bf178066940d3c4a112"
      }
    ],
    "width": 96,
    "height": 96
  },
  {
    "id": "audiobookshelf",
    "category": "self-hosted-book-libraries",
    "url": "https://raw.githubusercontent.com/audiobookshelf/audiobookshelf-client-react/7c76eb42bd7ab981b82ad56ffa4cf8a7068ffa8f/public/images/icon.svg",
    "extension": "webp",
    "display_sha": "6c7ef9ba6cd77cd77af75c0fdbba5c3cb21534ff31a48c32bfa39a017e7bbcf0",
    "extras": [
      {
        "file": "audiobookshelf-source.svg.txt",
        "sha": "1ac4b88f480bb75c6185b970fe747fcdb8e40fed95523e41d0d5284b251d2a38"
      },
      {
        "file": "audiobookshelf-GPL-3.0.txt",
        "sha": "a74729ebd33e089e3cfe7186aec3f85e3115957d95ab69e32bb372da53c4611e"
      }
    ],
    "width": 96,
    "height": 96
  },
  {
    "id": "xwiki",
    "category": "self-hosted-wikis",
    "url": "https://www.xwiki.org/xwiki/bin/download/Main/Logo/XWiki-logo-color.svg?rev=1.1",
    "extension": "webp",
    "display_sha": "246e793cd0b70d75969ef9d5f622ec77688b7110fec4f7c5c3a18643c7f6382d",
    "extras": [
      {
        "file": "xwiki-source.svg.txt",
        "sha": "0ef09e4ecc830fa1f3f644406217de7d0ec919efff1a64ac2900b5dd59aa3f96"
      },
      {
        "file": "xwiki-CC-BY-1.0.txt",
        "sha": "a33022da0d93b24c339432e477d5e657cf14355662af566c7b2ede2143b22ad2"
      }
    ],
    "width": 96,
    "height": 26
  },
  {
    "id": "hypothesis",
    "category": "python-unit-testing",
    "url": "https://raw.githubusercontent.com/HypothesisWorks/hypothesis/42f845c1a07a740a20b56ccbd5b72b5e029af270/brand/dragonfly-rainbow.png",
    "extension": "webp",
    "display_sha": "98dad76754d1d7d14625f18f7da9aef540d432ba452f71a72d0c2c1f7a12e4a6",
    "extras": [
      {
        "file": "hypothesis-preferred-source.svg.txt",
        "sha": "8bf5efc608af6b27e1d446ae5968332a375a32ab2af51819bfee664b51601478"
      },
      {
        "file": "hypothesis-brand-guidelines.txt",
        "sha": "f22b14da3ca658b9f329f11784e26a0defa727b32a10a1b2586d42655f8abaed"
      }
    ],
    "width": 95,
    "height": 96
  },
  {
    "id": "yabai",
    "category": "mac-window-layouts",
    "url": "https://raw.githubusercontent.com/asmvik/yabai/b96339d1f8c2bbb45387154da830e96c987a116c/assets/icon/1x/icon-128px.png",
    "extension": "webp",
    "display_sha": "c36c23cc5560b94b3eac1f45b3b75346b339696b66972cce2b8b3bf9b509cbb7",
    "extras": [
      {
        "file": "yabai-source.svg.txt",
        "sha": "44c9edd4cae4873eea5676da2c066586192e15b8dcd67d226f86fcb28cff6bac"
      },
      {
        "file": "yabai-source.png",
        "sha": "fb4587c2d02572605c9b8c1608a0900383f51db4e30782fc576ecc74743d127f"
      },
      {
        "file": "yabai-MIT.txt",
        "sha": "2dd345192ecb21c6b42fd2cec29b6dd9bbc27688f37c9c3c20bd63ba216f8938"
      }
    ],
    "width": 96,
    "height": 96
  },
  {
    "id": "wordpress",
    "category": "content-management-systems",
    "url": "https://s.w.org/images/wmark.png",
    "extension": "webp",
    "display_sha": "f9edf58df43a7dab0bd9cb6295f2c95bf50c7a6ece12b4d49d8b3bc1a08e4bc5",
    "extras": [
      {
        "file": "wordpress-source.png",
        "sha": "06049b810ea5605edc375f6208fb788efaa5a95ee40d6ee0d84b9d2e2639ecb3"
      }
    ],
    "width": 96,
    "height": 96
  },
  {
    "id": "hammerspoon-2",
    "category": "desktop-input-automation",
    "url": "https://raw.githubusercontent.com/Hammerspoon/Hammerspoon2/327fbc50bb63e3e4650d580b07e2f64c495cb29c/Hammerspoon%202/AppIcon.icon/Assets/Logo.svg",
    "extension": "webp",
    "display_sha": "f73066d68c02ddd041454edb1ba69b7119680c0e95f291215602cd156d9a0092",
    "extras": [
      {
        "file": "hammerspoon-2-source.svg.txt",
        "sha": "2bc2de06db7c08647cd305499a61cbbe7b11f524d4163d89246075b5eec8c3a7"
      },
      {
        "file": "hammerspoon-2-original-PD-source.svg.txt",
        "sha": "03dbf5f311289b076330b4a08b13e6da0f5d64ce4d459ece6006b1e61f85372f"
      },
      {
        "file": "hammerspoon-2-appicon-manifest.txt",
        "sha": "02d0a8bd11c4d055f36359cfa9039941292c4fb21786ab90573ddbe84f3efc15"
      },
      {
        "file": "hammerspoon-2-MIT.txt",
        "sha": "8db7efc030f9e3dab7679b0bbe29a3314e6f938545a2651031cc6d6bd7b1f43d"
      }
    ],
    "width": 96,
    "height": 92
  }
];
test('verified product marks retain exact source, official evidence, and displayed bytes',()=>{
 const aggregate=read(base+'official-icons-2026-12-29-batch-14.txt').toString();
 assert.ok(read('site/src/pages/terms.astro').toString().includes('official-icons-2026-12-29-batch-14.txt'));
 for(const r of records){
  assert.equal(logos[r.id],r.url);
  assert.ok(JSON.parse(read('categories/'+r.category+'.json')).products.some(p=>p.id===r.id));
  assert.equal(hash('site/public/product-logos/'+r.id+'.'+r.extension),r.display_sha);
  if(r.extension==='png')assert.equal(pngs[r.id],r.display_sha);else assert.equal(pngs[r.id],undefined);
  const note=read(base+r.id+'.txt').toString();
  for(const v of [r.url,r.display_sha]){assert.ok(note.includes(v));assert.ok(aggregate.includes(v));}
  for(const x of r.extras){assert.equal(hash(base+x.file),x.sha);assert.ok(note.includes(x.file));assert.ok(aggregate.includes(x.sha));}
 }
});
