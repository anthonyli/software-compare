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
    "id": "biome",
    "category": "code-formatters-linters",
    "url": "https://raw.githubusercontent.com/biomejs/resources/8829f6bb708d202ea6e796a0077503a0a35552ff/svg/icon-light-transparent.svg",
    "extension": "webp",
    "display_sha": "d2145a0cbdc34e12f2d23985fc0e33017bc43e3c5752f2e662dd42aafa0d77b4",
    "extras": [
      {
        "file": "biome-source.svg.txt",
        "sha": "4c4cbf34beb4941b085d4982196d923adf886aa32ab8cc3cf5cd6fe3d38b19a2"
      },
      {
        "file": "biome-artwork-license.txt",
        "sha": "f57f51d73fbfb1027118125d135ef4d6afb4a8fe38c8ca649b88d74e97e88224"
      },
      {
        "file": "biome-CC-BY-SA-4.0.txt",
        "sha": "28a9529c7d0bb4dc51f4bf5c116a3d16ef247a052f7591466768ddf563fd1cf5"
      }
    ],
    "width": 96,
    "height": 83
  },
  {
    "id": "mpc-be",
    "category": "local-video-players",
    "url": "https://commons.wikimedia.org/wiki/File:MPC-BE.logo.1.png",
    "extension": "webp",
    "display_sha": "a2dd303e2373dae38976a19e4a8d3146b2ef92d82598e0b4d304119c051ed906",
    "extras": [
      {
        "file": "mpc-be-source.png",
        "sha": "4c5c88a6324e952955b650ee987c80069ce0d9c479b048207882c5084abf72c0"
      },
      {
        "file": "mpc-be-GPL-3.0.txt",
        "sha": "6b2a3cc4ed19d5df0504750ece5b49647554e61261397a5f274836e6cfef875c"
      }
    ],
    "width": 96,
    "height": 96
  },
  {
    "id": "openspeedtest",
    "category": "network-speed-testing",
    "url": "https://commons.wikimedia.org/wiki/File:Open-Speed-Test.png",
    "extension": "webp",
    "display_sha": "f44cd58c486198ca38dd3ae5129988261adb3b93566e4609204583c610cac7a9",
    "extras": [
      {
        "file": "openspeedtest-source.png",
        "sha": "61319fa7ccc900681c2fee749611d0a44ec60f61d72859f0444bd5fa62333c2f"
      },
      {
        "file": "openspeedtest-CC-BY-SA-4.0.txt",
        "sha": "28a9529c7d0bb4dc51f4bf5c116a3d16ef247a052f7591466768ddf563fd1cf5"
      }
    ],
    "width": 96,
    "height": 96
  },
  {
    "id": "iobroker",
    "category": "home-automation-platforms",
    "url": "https://raw.githubusercontent.com/ioBroker/ioBroker/6adbefb48a89fe38fb3dd0f12c1d8a003f9eb63e/img/logos/ioBroker_Logo_512px.png",
    "extension": "webp",
    "display_sha": "bd95d15bf2cef068bcd936d11cc2af8c627ea9a99cbce6bda4f1712f199eb6eb",
    "extras": [
      {
        "file": "iobroker-source.png",
        "sha": "32d387675eebcbeeff5443d03b739545640df623f6fa592ce17c06651dc778b8"
      },
      {
        "file": "iobroker-MIT.txt",
        "sha": "296f291911109c3a9cc0549ab40363b1375dc2934bbf1656a89e1dc3d2ddd7c7"
      }
    ],
    "width": 96,
    "height": 96
  },
  {
    "id": "pipenv",
    "category": "python-package-managers",
    "url": "https://raw.githubusercontent.com/pypa/pipenv/b756d98826f989fba1393b2a4bd233d785ec663b/docs/_static/pipenv.png",
    "extension": "webp",
    "display_sha": "562b27036673ecda7ed74fc697971897a49422d5546a7c25928165779904975b",
    "extras": [
      {
        "file": "pipenv-source.png",
        "sha": "8b8017044b74e6542721e5dca4be8281145558a37c6c078bd96ff1146be1d3a0"
      },
      {
        "file": "pipenv-MIT.txt",
        "sha": "5ecf69f0af47ec65cec838d45efa5099246b36561a1590e33c278a14fb130e2c"
      }
    ],
    "width": 81,
    "height": 96
  },
  {
    "id": "ranger",
    "category": "terminal-file-managers",
    "url": "https://raw.githubusercontent.com/ranger/ranger-assets/a614c62d96d9a358ca8c3ee58748c2e6393ae7ac/logo/ranger312.png",
    "extension": "webp",
    "display_sha": "0723141ce48279fb2d244f06295696cd5eec362ed38ac047e0cab6aca71b6d85",
    "extras": [
      {
        "file": "ranger-source.svg.txt",
        "sha": "8ec9cddfdb394a5362875eb5552c01c4bf29ce96567682452661b0688ad9d543"
      },
      {
        "file": "ranger-source.png",
        "sha": "0419828fa8a4722d3fb74fd546940fbca2df50245cf3f8dd3c0769fdfcab9f6c"
      },
      {
        "file": "ranger-CC-BY-SA-4.0.txt",
        "sha": "28a9529c7d0bb4dc51f4bf5c116a3d16ef247a052f7591466768ddf563fd1cf5"
      }
    ],
    "width": 96,
    "height": 84
  },
  {
    "id": "dify",
    "category": "visual-agent-builders",
    "url": "https://assets.dify.ai/official/resources/dify-design-kit.zip",
    "extension": "webp",
    "display_sha": "da15f38bb64ee2f151337fb9ead14f97764826946669e132b5d1c3495fb1d655",
    "extras": [
      {
        "file": "dify-source.svg.txt",
        "sha": "5fca8e851a5d2aaac0cea375d5b4e368d8115e6ffa095bf42512d0b81c6db713"
      }
    ],
    "width": 96,
    "height": 96
  },
  {
    "id": "puppet",
    "category": "host-configuration-management",
    "url": "https://commons.wikimedia.org/wiki/File:Logo-puppet-icon-reg.svg",
    "extension": "webp",
    "display_sha": "e63bfdac11a3f7aabe597e9ddf7f0d68c50ad57a6bdeb5fe77611c239afd29b1",
    "extras": [
      {
        "file": "puppet-source.svg.txt",
        "sha": "c52fa03fc71ef997809f8b7b89a73442b53b055ade8bfe46988d60d8dd6bdf1a"
      },
      {
        "file": "puppet-CC-BY-SA-4.0.txt",
        "sha": "28a9529c7d0bb4dc51f4bf5c116a3d16ef247a052f7591466768ddf563fd1cf5"
      }
    ],
    "width": 86,
    "height": 96
  },
  {
    "id": "irfanview",
    "category": "desktop-image-viewers",
    "url": "https://commons.wikimedia.org/wiki/File:IrfanView_Logo.png",
    "extension": "webp",
    "display_sha": "b3c77b1d3e31954ac98abb2520a385f79faedbdec889fa410a73d6d99e8e8ec9",
    "extras": [
      {
        "file": "irfanview-source.png",
        "sha": "f1ab2cc745648b0c4ea97936df9dc07dbac33cf724a38cbf5890951d07bec3ff"
      },
      {
        "file": "irfanview-CC-BY-SA-4.0.txt",
        "sha": "28a9529c7d0bb4dc51f4bf5c116a3d16ef247a052f7591466768ddf563fd1cf5"
      }
    ],
    "width": 96,
    "height": 96
  },
  {
    "id": "gnome-sound-recorder",
    "category": "audio-recorders",
    "url": "https://download.gnome.org/sources/gnome-sound-recorder/3.31/gnome-sound-recorder-3.31.90.tar.xz",
    "extension": "webp",
    "display_sha": "5ecb6f37a24178f2a871176e10601cff93a4dbdb4c6c874a4c218c234274ab92",
    "extras": [
      {
        "file": "gnome-sound-recorder-source.svg.txt",
        "sha": "2836690be9fefef5f6661aa4bf7bea2e9cced4e34f3fd1fbc4f84963ad93edc8"
      }
    ],
    "width": 96,
    "height": 96
  }
];
test('verified product marks retain exact source, official evidence, and displayed bytes',()=>{
 const aggregate=read(base+'official-icons-2026-12-30-batch-15.txt').toString();
 assert.ok(read('site/src/pages/terms.astro').toString().includes('official-icons-2026-12-30-batch-15.txt'));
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
