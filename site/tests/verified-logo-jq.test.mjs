import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
const read=p=>readFileSync(new URL('../../'+p,import.meta.url));
const hash=p=>createHash('sha256').update(read(p)).digest('hex');
test('jq verified official icon, source and artwork credit',()=>{
 const logos=JSON.parse(read('site/src/lib/product-logo-sources.json'));
 assert.equal(logos.jq,"https://github.com/jqlang/jq/blob/84882169b9b420547e3b2a28aa7c68570984d4b6/docs/public/icon.svg");
 assert.ok(JSON.parse(read('categories/cli-structured-data.json')).products.some(p=>p.id==='jq'));
 assert.equal(hash('site/public/product-logos/jq.webp'),'428b5b765d80b7d5b3e74b2c5c8c695ccfc646e8d3064b2b89c2bda0b17e5a21');
 const note=read('site/public/licenses/product-logos/jq.txt').toString();
 for(const value of ["https://github.com/jqlang/jq/blob/84882169b9b420547e3b2a28aa7c68570984d4b6/docs/public/icon.svg","https://github.com/jqlang/jq/blob/84882169b9b420547e3b2a28aa7c68570984d4b6/COPYING","https://creativecommons.org/licenses/by/3.0/",'itchyny','428b5b765d80b7d5b3e74b2c5c8c695ccfc646e8d3064b2b89c2bda0b17e5a21','aadba923ee9354cacbfb8a0d65cb56f65d01d39b74501e83ad2da49a378d2ca9','ad2b4a266b2268939c1446979759706077421cf906a203aa188c6f396e8cfd74']) assert.ok(note.includes(value));
 assert.equal(hash('site/public/licenses/product-logos/jq-source.svg.txt'),'aadba923ee9354cacbfb8a0d65cb56f65d01d39b74501e83ad2da49a378d2ca9');
 assert.equal(hash('site/public/licenses/product-logos/jq-COPYING.txt'),'ad2b4a266b2268939c1446979759706077421cf906a203aa188c6f396e8cfd74');
 assert.ok(read('site/src/pages/terms.astro').toString().includes('/licenses/product-logos/jq.txt'));
});
