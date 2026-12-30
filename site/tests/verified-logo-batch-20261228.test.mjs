import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
const read=p=>readFileSync(new URL('../../'+p,import.meta.url));
const digest=b=>createHash('sha256').update(b).digest('hex');
const sources=JSON.parse(read('site/src/lib/product-logo-sources.json'));
const rows=[["storyblok", "content-management-systems", "https://drive.google.com/file/d/1N-Ehw_cYISG0tyPTBAgggQ2LGaJsrUjr/view", "95c577451f20aeb7598375d3464e26127b13556ed67e891f5bb4125b0e6d95b1", "storyblok-source.svg.txt", "a000c45e2efe4c413d7cd32fbdb324924d24c620affda9d53ea647f3b183ec86"], ["selenium", "web-e2e-testing", "https://github.com/SeleniumHQ/seleniumhq.github.io/blob/4ba7a1be22007c4ceba1adeb5c59603e73e4bbce/website_and_docs/static/images/logos/selenium-mark-green.svg", "b7059fa22bc894dd746eb3aa1346d5a5c4bd29253f8cab8c97abfc77cc8d3304", "selenium-source.svg.txt", "0cb29616e5f40a54902d7664f92a182945d58e86caf3bf04bba1528b2ae6ae85"], ["drupal", "content-management-systems", "https://classic.drupal.org/files/EL_blue_RGB%281%29.png", "d486d2dd06e5211d42eaf80213f3620e2e1d099c4a9b91b3604477537ecb82de", "drupal-source.png", "416acf2ed3a3c84795109dff97da61c67ba669913ba14ce98d2d1445db0c98e5"]];
test('December 28 verified marks retain exact official source identity and notices',()=>{
 const notice=read('site/public/licenses/product-logos/official-icons-2026-12-28.txt').toString();
 for(const [id,cat,url,hash,original,originalHash] of rows){
   assert.equal(sources[id],url);
   assert.ok(JSON.parse(read('categories/'+cat+'.json')).products.some(p=>p.id===id));
   const b=read('site/public/product-logos/'+id+'.webp');
   assert.equal(digest(b),hash);
   assert.equal(b.subarray(0,4).toString(),'RIFF');
   assert.equal(b.subarray(8,12).toString(),'WEBP');
   assert.equal(digest(read('site/public/licenses/product-logos/'+original)),originalHash);
   assert.ok(notice.includes(url));
   assert.ok(read('site/public/licenses/product-logos/'+id+'.txt').includes(Buffer.from(url)));
 }
 assert.ok(notice.includes('Drupal is a registered trademark of Dries Buytaert.'));
 assert.ok(read('site/src/pages/terms.astro').includes(Buffer.from('official-icons-2026-12-28.txt')));
});
