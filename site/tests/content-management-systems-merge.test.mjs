import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const read=p=>fs.readFileSync(new URL('../../'+p,import.meta.url),'utf8');
const cat=JSON.parse(read('categories/content-management-systems.json'));
const sections={'website-cms':['wordpress','drupal','joomla','ghost','typo3','grav'],'headless-cms':['strapi','directus','payload','sanity','contentful','storyblok']};
test('combined CMS directory preserves product boundaries and old product URLs',()=>{
 assert.deepEqual(cat.products.map(p=>p.id),Object.values(sections).flat());
 const redirects=read('site/public/_redirects').split(/\r?\n/);
 for(const [old,ids] of Object.entries(sections)){
   assert.equal(fs.existsSync(new URL('../../categories/'+old+'.json',import.meta.url)),false);
   for(const suffix of ['', '/']){
     assert.ok(redirects.includes('/c/'+old+suffix+' /c/content-management-systems/ 301'));
     for(const id of ids)assert.ok(redirects.includes('/p/'+old+'/'+id+suffix+' /p/content-management-systems/'+id+'/ 301'));
   }
   for(const id of ids){
     const p=cat.products.find(x=>x.id===id);
     assert.equal(p.category_variant,old==='website-cms'?'site':'api-first');
     assert.deepEqual(Object.keys(p.features),cat.features.map(f=>f.key));
     if(old==='website-cms'){assert.equal(p.features.graphql.value,'unknown');assert.equal(p.features.rest.value,'unknown');}
   }
 }
 assert.match(read('site/src/pages/c/[slug].astro'),/CMS 类型/);
});
