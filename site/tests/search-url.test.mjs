import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {prepareSearchIndex,searchCatalog} from '../src/lib/search.mjs';
const rows=[
 {id:'a',name:'Alpha',official_url:'https://www.alpha.example/product/',github_url:'https://github.com/Acme/Alpha'},
 {id:'b',name:'Beta',official_url:'https://shared.example/product/B?sku=Beta',source_repo_url:'https://codeberg.org/org/beta'},
 {id:'c',name:'Gamma',official_url:'https://shared.example/product/C?sku=Gamma'},
 {id:'d',name:'Unique',official_url:'https://unique.example/path/#specific'},
 {id:'d',name:'Unique',official_url:'https://unique.example/path/#specific',href:'/second'},
 {id:'special',name:'gpx.studio'},
 {id:'spaceship',name:'Spaceship',official_url:'https://www.spaceship.example/domain/com'},
 {id:'repo-only',name:'Repo',official_url:'https://github.com/org/repo'},
];
const index=prepareSearchIndex(rows), hits=(q,lim=12)=>searchCatalog(index,q,lim).map(p=>p.id);
test('literal URLs match only recorded identity, not arbitrary paths, query variants or shared hosts',()=>{
 for(const q of ['https://www.alpha.example/product/','http://alpha.example/product','alpha.example/product/','https://alpha.example/product/?utm_source=x','HTTPS://GITHUB.COM/ACME/ALPHA.GIT/'])assert.deepEqual(hits(q),['a'],q);
 assert.deepEqual(hits('https://shared.example/product/B?sku=Beta'),['b']);
 assert.deepEqual(hits('https://shared.example/product/B?utm_campaign=x&sku=Beta'),['b']);
 assert.deepEqual(hits('https://codeberg.org/org/beta'),['b']);
 assert.deepEqual(hits('https://unique.example/path/#specific'),['d','d']);
 for(const q of ['https://shared.example/','https://shared.example/product','https://shared.example/product/b?sku=Beta','https://shared.example/product/B?sku=Gamma','https://shared.example/product/B','https://unique.example/path/#other','https://unique.example/path/','https://github.com/Acme/Alpha/issues','https://github.com/Acme/Alpha-malware','https://github.com/','https://codeberg.org/','https://alpha.example.evil/product','https://alpha.example@evil.example/product','https://user:pass@alpha.example/product','https://alpha.example:444/product','https://alpha.example/other','https://alpha.example/product/?id=bad','https://alpha.example/product/#other','file:///alpha.example/product','https://'])assert.deepEqual(hits(q),[],q);
});
test('home domains locate one unambiguous official product, preserve cross-listed rows and name matching',()=>{
 assert.deepEqual(hits('alpha.example'),['a']);
 assert.deepEqual(hits('https://unique.example/'),['d','d']);
 assert.deepEqual(hits('unique.example',1),['d']);
 assert.deepEqual(hits('unique.example',0),[]);
 assert.deepEqual(hits('shared.example'),[]);
 assert.deepEqual(hits('github.com'),[]);
 assert.deepEqual(searchCatalog(prepareSearchIndex([rows[7]]),'https://github.com/'),[]);
 assert.equal(hits('Alpha')[0],'a');
 assert.equal(hits('gpx.studio')[0],'special');
 assert.equal(hits('space.ship')[0],'spaceship');
});
test('existing real products resolve pasted URLs using catalog records',()=>{
 const root=new URL('../../categories/',import.meta.url);
 const ids=new Set(['loopvideo','umami','tailscale','wise','flclash','spaceship-domains']);
 const products=fs.readdirSync(root).filter(f=>f.endsWith('.json')).flatMap(f=>JSON.parse(fs.readFileSync(new URL(f,root))).products||[]).filter(p=>ids.has(p.id));
 const idx=prepareSearchIndex(products);
 for(const [q,id] of [['https://loopvideo.app/','loopvideo'],['loopvideo.app','loopvideo'],['umami.is','umami'],['https://github.com/concord-net/FlClash','flclash'],['https://wise.com/','wise'],['https://www.spaceship.com/','spaceship-domains']])
  assert.deepEqual([...new Set(searchCatalog(idx,q).map(p=>p.id))],[id],q);
 assert.equal(searchCatalog(idx,'https://tailscale.com/').filter(p=>p.id==='tailscale').length,2);
 assert.deepEqual(searchCatalog(idx,'github.com'),[]);
 const endpoint=fs.readFileSync(new URL('../src/pages/search-index.json.ts',import.meta.url),'utf8');
 for(const field of ['official_url','github_url','source_repo_url'])assert.ok(endpoint.includes(field+': p.'+field));
});
