import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createHash} from 'node:crypto';
const read=p=>fs.readFileSync(new URL('../../'+p,import.meta.url));
const hash=p=>createHash('sha256').update(read(p)).digest('hex');
const json=p=>JSON.parse(read(p));
const logos=json('site/src/lib/product-logo-sources.json');
const terms=read('site/src/pages/terms.astro').toString();
const base='site/public/licenses/product-logos/';
const records=[
  {
    "id": "kde-connect",
    "category": "nearby-file-transfer",
    "url": "https://raw.githubusercontent.com/KDE/kdeconnect-kde/0cd5d284ca5828d7bd98afe98ead529cc72ccf0e/icons/app/sc-apps-kdeconnect.svg",
    "source_file": "kde-connect-source.svg.txt",
    "source_sha": "eb466ac43c6dd056afd9675d3698ff8b3e138b8275cb8e3f4bf9f8e11db3b85a",
    "display_sha": "6bcacfd26f712e4071797833d0cb3ce0322ecc7be57e9833034286b507dbda82",
    "license_file": "kde-connect-GPL.txt",
    "license_sha": "2ca9503d76d1ffab14f599b4741382eec11face60ad1f0d7a41897809003a286",
    "license_kind": "GPL",
    "extras": []
  },
  {
    "id": "dokuwiki",
    "category": "self-hosted-wikis",
    "url": "https://raw.githubusercontent.com/dokuwiki/logo/8f2dffe84397f22589ab745bef3ccd301a8b8665/dist/dokuwiki-logo-sm.svg",
    "source_file": "dokuwiki-source.svg.txt",
    "source_sha": "cfb51753bdefeb7def7b2855ea67f77d9f30ffd6463c0801ddada66170e031fe",
    "display_sha": "64d96cd3368c3546aa5a1bca904a95cb66ada52961540b7d24c4e2c87df98a3e",
    "license_file": "dokuwiki-GPL.txt",
    "license_sha": "8177f97513213526df2cf6184d8ff986c675afb514d4e68a404010521b880643",
    "license_kind": "GPL",
    "extras": [
      {
        "file": "dokuwiki-responsive-source.svg.txt",
        "sha": "e962060000db1f2f4b8b7d60e2f299404d41961036b676fd720f0f2b65da0cde"
      },
      {
        "file": "dokuwiki-editable-source.zip",
        "sha": "105412960816303de5e309d9ea2774cd1ad64249ff2f1070dbd224fb355533f4"
      }
    ]
  },
  {
    "id": "pgmodeler",
    "category": "database-modeling-tools",
    "url": "https://raw.githubusercontent.com/pgmodeler/pgmodeler/7d982ccc92e58ca2d820831cbc610798bce37a27/libs/libgui/res/icons/pgmodeler_logo.png",
    "source_file": "pgmodeler-source.png",
    "source_sha": "a841da61013f67e3279d3497b540552fdf791f1eb349eea5e1cbdab8722f0255",
    "display_sha": "bcfee088acaadff9c139bf3803ecdf7e0808f60dd8820ab50aba12c367aedae9",
    "license_file": "pgmodeler-GPL.txt",
    "license_sha": "89518910c6e10519d6857d23372ffe958f55c8fd8bec50afa06238b5bee450b6",
    "license_kind": "GPL",
    "extras": []
  },
  {
    "id": "plantuml",
    "category": "diagrams-as-code",
    "url": "https://raw.githubusercontent.com/plantuml/plantuml/fea90fc6fb66ab6626a8af5faa28c686c5670646/src/main/resources/net/sourceforge/plantuml/version/logo.png",
    "source_file": "plantuml-source.png",
    "source_sha": "37ec68584df13677cc84948de0c48a085b6e203c2ef1cf7216ba58e8b3330c51",
    "display_sha": "805baf89bdc833a44b74c29573b5723a40ce1887b6738460c8a3f9c3bcd0a945",
    "license_file": "plantuml-GPL.txt",
    "license_sha": "8ceb4b9ee5adedde47b31e975c1d90c73ad27b6b165a1dcd80c7c545eb65b903",
    "license_kind": "GPL",
    "extras": []
  },
  {
    "id": "saga-gis",
    "category": "desktop-gis",
    "url": "https://sources.debian.org/data/main/s/saga/9.15.0%2Bdfsg-1/saga-gis/src/saga_core/saga_gui/res/saga_icon_96.png",
    "source_file": "saga-gis-source.png",
    "source_sha": "50be6ee8fadc4c7e7c1962b213d8659b74cbe31a02a43bbb31a37d744ce4e051",
    "display_sha": "93baf836ea72c23e0dec67e39229c98ae5eecb24ad13424d801a616a5e67c0bd",
    "license_file": "saga-gis-GPL.txt",
    "license_sha": "05ac621c6ef92322dcdaecd088d4326544f3c14718cc5d496cee5df2aecbb84e",
    "license_kind": "GPL",
    "extras": [
      {
        "file": "saga-gis-source.svg.h.txt",
        "sha": "b7318183df5486be1fffbf68ead6a5cfa4ccf5446bae18eb5440960b287e6ff8"
      },
      {
        "file": "saga-gis-preferred-source.svg.txt",
        "sha": "3eccd750767683964ca0b3cf75bb48ba967f859397d4b075a888eaeea4a71364"
      }
    ]
  },
  {
    "id": "openrefine",
    "category": "csv-table-tools",
    "url": "https://raw.githubusercontent.com/OpenRefine/OpenRefine/c4ba2e0a7b6483409e493168dd062ab326cf84f5/main/webapp/modules/core/images/logo-gem-126.svg",
    "source_file": "openrefine-source.svg.txt",
    "source_sha": "48a9ea4b01011bf7ef4434f139b4bb92a0dc93f9991ec4ced5cdb0c296457ad9",
    "display_sha": "83dccf775f4acf041f8b3f9d103753768295b963f7049ec78bb4d3b4cf5d84aa",
    "license_file": "openrefine-BSD.txt",
    "license_sha": "24ab0f348a7f5a8f9f5ae3d74083b9330c88477b71682ef7befabfb923c9832b",
    "license_kind": "BSD",
    "extras": []
  },
  {
    "id": "kanboard",
    "category": "self-hosted-project-management",
    "url": "https://raw.githubusercontent.com/kanboard/kanboard/6cefec6b612f91009a759f5a1689167f9199aa51/assets/img/inkscape-optimized-icon.svg",
    "source_file": "kanboard-source.svg.txt",
    "source_sha": "5e343a13cb0df0bf0f7186201442ea1f7c253b9cd6b0f087aab5bb75334fb306",
    "display_sha": "d9a98c58b49d7532617f1664ce84e7fa78e184db178d70a9c67771d2ff276e40",
    "license_file": "kanboard-MIT.txt",
    "license_sha": "df88a58a28ae686f60f737fcdc27c2a7895da9e89d93da710c595e4b95c4edac",
    "license_kind": "MIT",
    "extras": [
      {
        "file": "kanboard-preferred-source.svg.txt",
        "sha": "bc134ebcc3bb256fcda01f79fb1b28bfb2a7221d49b5c23168054b65e1ce6793"
      }
    ]
  },
  {
    "id": "btop",
    "category": "hardware-system-monitors",
    "url": "https://raw.githubusercontent.com/aristocratos/btop/58d661e3986415132f8560e3e561036759865160/Img/icon.svg",
    "source_file": "btop-source.svg.txt",
    "source_sha": "fdd88bf17cf042d96a786427d1ac2bf1641510f34aee57e80508a0a781c2425d",
    "display_sha": "b39ba6ea84fcf6ec4376a4689563566cfd4685cd5d41dbf80ae14179013dfc3e",
    "license_file": "btop-Apache.txt",
    "license_sha": "cfc7749b96f63bd31c3c42b5c471bf756814053e847c10f3eb003417bc523d30",
    "license_kind": "Apache",
    "extras": []
  },
  {
    "id": "pnpm",
    "category": "javascript-package-managers",
    "url": "https://raw.githubusercontent.com/pnpm/pnpm.io/9aef634baa8195641db08218251c3c8a0ab6c90e/static/docs-assets/12.x/img/logos/pnpm-standard-no-text.svg",
    "source_file": "pnpm-source.svg.txt",
    "source_sha": "94a665893839b1e13325df98ceb40fd5193b6c56ba695abd415677f493e9fb5c",
    "display_sha": "a14d695648154e30adb89412dfeca5d1d299e2b2fad4910778e08477b06e251f",
    "license_file": "pnpm-MIT.txt",
    "license_sha": "079f959308fbf90a7c8f82df8b3f9c52475c62e36738609222e1365df211a489",
    "license_kind": "MIT",
    "extras": []
  },
  {
    "id": "homebrew",
    "category": "desktop-package-managers",
    "url": "https://raw.githubusercontent.com/Homebrew/brew.sh/8243ae3a03b57674b99567b304387bc89a8b44d8/assets/img/homebrew.svg",
    "source_file": "homebrew-source.svg.txt",
    "source_sha": "bba1a571d233ebbbf1f27bb282b5f1146d3d2a347f17d8b8f6ce189d0f671449",
    "display_sha": "151380263022e765570397f2b0918ddcdb4223413d7b3b97dd16f2530603c14d",
    "license_file": "homebrew-BSD.txt",
    "license_sha": "f80329e58613ad669c0e73cb132d8060b9b2c55e339c73848068e4d1567f4627",
    "license_kind": "BSD",
    "extras": []
  },
  {
    "id": "zellij",
    "category": "terminal-multiplexers",
    "url": "https://raw.githubusercontent.com/zellij-org/zellij/58296b53e0e51bf2c33e353fbc31f6f272f27336/assets/logo.svg",
    "source_file": "zellij-source.svg.txt",
    "source_sha": "17f7fbc64c394a628be149788422a4617326086f089110222a39190ed306407f",
    "display_sha": "bbc522d7319a3133c949b0d6a6e10ef8d7d0519960d2268b9fdfd7bf4bd91bf4",
    "license_file": "zellij-MIT.txt",
    "license_sha": "9aa6c363b18a48eeecbffe13ff390c76ede2c90eb37ba17dfbbaffc42892d87d",
    "license_kind": "MIT",
    "extras": []
  },
  {
    "id": "weblate",
    "category": "localization-management",
    "url": "https://raw.githubusercontent.com/WeblateOrg/weblate/9a6265100b07e2fa1131e6ea8d76666dcbd7784c/weblate/static/weblate.svg",
    "source_file": "weblate-source.svg.txt",
    "source_sha": "bc396c1fd8efe964061c64821c5669fc0314e6375cca9fa2f686d72532ffae8e",
    "display_sha": "7546c7fdf1b62987c0e862d172e478933c07aaec5ff76f3515186ddf76b44ef9",
    "license_file": "weblate-GPL.txt",
    "license_sha": "b6a8bf63ae2c95b0aa256ee774680d7bd18f21f457da75466f7610b3b16acc4e",
    "license_kind": "GPL",
    "extras": []
  }
];
test('third verified icon batch preserves official sources, attribution and exact images',()=>{
 for(const r of records){
  assert.ok(json('categories/'+r.category+'.json').products.some(p=>p.id===r.id));
  assert.equal(logos[r.id],r.url);
  assert.equal(hash('site/public/product-logos/'+r.id+'.webp'),r.display_sha);
  assert.equal(hash(base+r.source_file),r.source_sha);assert.equal(hash(base+r.license_file),r.license_sha);
  const notice=read(base+r.id+'.txt').toString();
  for(const marker of [r.url,r.source_sha,r.display_sha,r.license_file])assert.ok(notice.includes(marker),marker);
  for(const f of [r.id+'.txt',r.source_file,r.license_file])assert.ok(terms.includes('/licenses/product-logos/'+f),f);
  for(const x of r.extras){assert.equal(hash(base+x.file),x.sha);assert.ok(terms.includes(x.file)&&notice.includes(x.sha));}
 }
 assert.match(terms,/KDE and its logo are trademarks of KDE e.V./);
 assert.match(terms,/pgModeler and its logo are trademarks of Nullptr Labs/);
});
