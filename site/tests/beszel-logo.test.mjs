import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
const read=p=>readFileSync(new URL('../../'+p,import.meta.url));
const hash=p=>createHash('sha256').update(read(p)).digest('hex');
test('Beszel exact author-approved product artwork and attribution',()=>{
 const source=JSON.parse(read('site/src/lib/product-logo-sources.json')).beszel;
 assert.equal(source,'https://github.com/homarr-labs/dashboard-icons/blob/main/svg/beszel.svg');
 assert.equal(hash('site/public/licenses/product-logos/beszel-original.svg'),'ee02dbbb1471cca0f4cce67502307f7c8e6ae4dd55ae1b247382cf1c978c1036');
 assert.equal(hash('site/public/product-logos/beszel.webp'),'01b9792e65869fb1786cd33f7c75d28c4b915372a21291cf87b0e39c33ae0a68');
 const notice=read('site/public/licenses/product-logos/beszel.txt').toString();
 for(const s of [source,'https://github.com/henrygd/beszel/discussions/905','fa276d248afa844db7f084b24d34ac18ab5a97e7','Copyright (c) 2024 henrygd'])assert.ok(notice.includes(s));
 assert.match(read('site/public/licenses/product-logos/beszel-license.txt').toString(),/MIT License/);
 assert.ok(read('site/src/pages/terms.astro').toString().includes('/licenses/product-logos/beszel.txt'));
});
