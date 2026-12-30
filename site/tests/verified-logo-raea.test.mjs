import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
const read=p=>readFileSync(new URL('../../'+p,import.meta.url));
const sha=p=>createHash('sha256').update(read(p)).digest('hex');
test('raea press mark preserved with scoped coverage permission',()=>{
 const logos=JSON.parse(read('site/src/lib/product-logo-sources.json'));
 assert.equal(logos.raea,'https://raea.io/press/logos/cat-black.svg');
 assert.equal(sha('site/public/product-logos/raea.webp'),'da827c45c98c76bdc90103ab2d45743d104807bbb4fa474f0ade80965d1139fb');
 assert.equal(sha('site/public/licenses/product-logos/raea-source.svg.txt'),'b5e0c1b334299fc1e956d8f4c728d18c49c9a513ec4eae1bcbb630609d33cd3d');
 assert.match(read('site/public/licenses/product-logos/raea.txt').toString(),/editorial coverage/);
 assert.match(read('site/src/pages/terms.astro').toString(),/\/licenses\/product-logos\/raea.txt/);
});
