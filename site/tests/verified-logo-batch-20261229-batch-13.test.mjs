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
    "id": "wispr-flow",
    "category": "system-voice-dictation",
    "url": "https://cdn.prod.website-files.com/682f84b3838c89f8ff7667db/68d427c7c5f98194a1c53c61_logo-symbol-dark.png",
    "extension": "png",
    "display_sha": "71fcb5a4fe0662abc2190de9c66f5fe47dc22d441672e46c3ff48949404aacc9",
    "extras": []
  },
  {
    "id": "typeface-font-manager",
    "category": "font-management-tools",
    "url": "https://www.dropbox.com/scl/fo/fqmfrt10k55zhj25zzb6d/ALmSpckypXtCjItzu4aGjak?rlkey=nqb78v9bujoh0qjbd36uwm1tt&dl=1",
    "extension": "png",
    "display_sha": "a858469347e21964a3a42058c233bdfabcf2bcd63924b3afc19a4721b2282272",
    "extras": []
  },
  {
    "id": "buttondown",
    "category": "newsletter-platforms",
    "url": "https://raw.githubusercontent.com/buttondown/brand/61279b01677a95d2e29fbb30f4297360962d59fe/Buttondown_Logo.svg",
    "extension": "png",
    "display_sha": "8358f6d784587d80cbbd855d229339b8317bb794797f0fdf625fe694b08f3200",
    "extras": [
      {
        "file": "buttondown-source.svg.txt",
        "sha": "f19288eb9de81af9593a6947ea2558d6bc8d4c7558cd21137fab5f6a4bc542bb"
      }
    ]
  },
  {
    "id": "zerotier",
    "category": "private-overlay-networks",
    "url": "https://46233949.fs1.hubspotusercontent-na1.net/hubfs/46233949/Downloads/Brand/ZeroTier-Icon-Gold.zip",
    "extension": "png",
    "display_sha": "decef7d96ae869c947d5b133eada5a3f1846066ac38f07e61ea7779b8380442c",
    "extras": []
  },
  {
    "id": "pocket-casts",
    "category": "podcast-clients",
    "url": "https://blog.pocketcasts.com/wp-content/uploads/2026/10/pc_press_kit.zip",
    "extension": "png",
    "display_sha": "6d7fb21e7346cc25d6da895972f51ff92ffef3acbf9f6a386210dd922518244c",
    "extras": []
  },
  {
    "id": "nomacs",
    "category": "desktop-image-viewers",
    "url": "https://raw.githubusercontent.com/nomacs/nomacs/20c3717e25eeb6a6dab39094e5a621ba8045629c/ImageLounge/nomacs.svg",
    "extension": "webp",
    "display_sha": "e1f65c40eae37bc66cfc26002283d77edb8e00e9af9ffd56b64c6463dc11e9ac",
    "extras": [
      {
        "file": "nomacs-source.svg.txt",
        "sha": "c80d52e9181ddec07117b4a166da56315836a004613c354c33c73ef492fef267"
      },
      {
        "file": "nomacs-GPL-3.0.txt",
        "sha": "3972dc9744f6499f0f9b2dbf76696f2ae7ad8af9b23dde66d6af86c9dfb36986"
      },
      {
        "file": "nomacs-upstream-copyright.txt",
        "sha": "4628dd7ec26f2042c59ddd422a69dc5baf75e0b4305075b83894b5cc71559bd6"
      },
      {
        "file": "nomacs-debian-copyright.txt",
        "sha": "df3a400774a9a5fe1072ace133c942d51762acfb0d222cdda565dd1e52646851"
      }
    ]
  },
  {
    "id": "qview",
    "category": "desktop-image-viewers",
    "url": "https://raw.githubusercontent.com/jurplel/qView/b8b993a5e0433ba7fa066e68d2346cc7dd1a7a8c/dist/linux/hicolor/256x256/apps/com.interversehq.qView.png",
    "extension": "webp",
    "display_sha": "eee3e52350d931854fa88ca38c76c1c3f610713cd4fe047e03000970804baa3e",
    "extras": [
      {
        "file": "qview-source.png",
        "sha": "f0070ad34b98b5778b3620ba333a2df621ac34bf468ab7f71bf180d062faade5"
      },
      {
        "file": "qview-GPL-3.0.txt",
        "sha": "8ceb4b9ee5adedde47b31e975c1d90c73ad27b6b165a1dcd80c7c545eb65b903"
      },
      {
        "file": "qview-packaging-copyright.txt",
        "sha": "a241cf42a31ae6ee0ec0f3a99844c4189440abc196832da12f642f2b5daf008c"
      },
      {
        "file": "qview-preferred-source.svg.txt",
        "sha": "060beab53c37df204c774226f1dc21693340158a52ac78c64986fa29e6cc3869"
      }
    ]
  },
  {
    "id": "font-manager-gtk",
    "category": "font-management-tools",
    "url": "https://raw.githubusercontent.com/FontManager/font-manager/9758009fd1e9051e45e8facbcf77026221a3c2d2/data/com.github.FontManager.FontManager.svg",
    "extension": "webp",
    "display_sha": "f6b7c5873faa1dc49c04a013c173a6bef60d6dcb42520594365d3e80c54acc93",
    "extras": [
      {
        "file": "font-manager-gtk-source.svg.txt",
        "sha": "488d4421faf9f661c72853d14297007439d93ee7b6246b2eca9cd622381e59a8"
      },
      {
        "file": "font-manager-gtk-GPL-3.0.txt",
        "sha": "8ceb4b9ee5adedde47b31e975c1d90c73ad27b6b165a1dcd80c7c545eb65b903"
      },
      {
        "file": "font-manager-gtk-packaging-copyright.txt",
        "sha": "69a18dc8a9d88f9c252ced9f9ac2e3d279d82d6494c912a6c33b8076af3d6c95"
      }
    ]
  },
  {
    "id": "kup",
    "category": "file-backup",
    "url": "https://raw.githubusercontent.com/KDE/kup/6f68713b57d9d13fa200c1bcedf2c526617667d1/icons/sc-apps-kup.svg",
    "extension": "webp",
    "display_sha": "81c12217bb60cb457cda247d18aed3558d6d9b294b479d7dc57fe2955726aaf2",
    "extras": [
      {
        "file": "kup-source.svg.txt",
        "sha": "4f386a20ee9acc1bdbd6601a8b3b5870715928378d65447ba7ab8034fd7007d1"
      },
      {
        "file": "kup-GPL-3.0.txt",
        "sha": "2ca9503d76d1ffab14f599b4741382eec11face60ad1f0d7a41897809003a286"
      },
      {
        "file": "kup-debian-copyright.txt",
        "sha": "aa8f184be5116468b0b32da3f2d56c3db1af7e4055fdf8cd95f39fd2b86b205a"
      }
    ]
  },
  {
    "id": "habitica",
    "category": "habit-tracking-tools",
    "url": "https://habitica.com/static/presskit/Logo/Icon.png",
    "extension": "png",
    "display_sha": "fb0d3e01f344edc6d0e57586db19f537b113614c8cc4ef21df36df19b7c3a0e7",
    "extras": []
  },
  {
    "id": "lighttpd",
    "category": "http-web-servers",
    "url": "https://www.lighttpd.net/light_logo_icon.png",
    "extension": "png",
    "display_sha": "523d4418b3f36351dc04b3372b46f611f1ba42cbe670854c00fdc5f10b3503f1",
    "extras": []
  },
  {
    "id": "pipewire",
    "category": "system-audio-routing",
    "url": "https://gitlab.freedesktop.org/pipewire/pipewire-org/-/raw/d83949e0c503f6688ede97aaa17ec9837abd0d7e/apple-touch-icon.png",
    "extension": "png",
    "display_sha": "f8079603b48867cd1251582e3b8becb718b1af1eacde6bfab51757f4161a3bf9",
    "extras": [
      {
        "file": "pipewire-source.svg.txt",
        "sha": "03814ccd1cdf8f02906b4625e6d240aa2e322dd408f3a5c1214025a2685a4bca"
      },
      {
        "file": "pipewire-artwork-license.txt",
        "sha": "cca8cd7a59a9e08630ed0bef82834f415c5674b28b61d6c1c7116651b4852fca"
      }
    ]
  },
  {
    "id": "elvish",
    "category": "shell-interpreters",
    "url": "https://raw.githubusercontent.com/elves/elvish/26a8bd5c4ee1eb5c0a2d53578d0368de2b8b3274/website/favicons/apple-touch-icon.png",
    "extension": "png",
    "display_sha": "a37bd3f7637888ae7765412b29cf7a882de8fe2172546ceeb4392c0dc5abcd4d",
    "extras": [
      {
        "file": "elvish-source.svg.txt",
        "sha": "8f206ace77dea299f27f6f0ae31a87a1ca61869746e16b086d8577244e03a183"
      },
      {
        "file": "elvish-BSD-2-Clause.txt",
        "sha": "07847851e9936330e8c486d66dda2993e3c1d8869f73f8cfb72c243c51d4d21b"
      }
    ]
  }
];
test('verified product marks retain exact source, official evidence, and displayed bytes',()=>{
 const aggregate=read(base+'official-icons-2026-12-29-batch-13.txt').toString();
 assert.ok(read('site/src/pages/terms.astro').toString().includes('official-icons-2026-12-29-batch-13.txt'));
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
