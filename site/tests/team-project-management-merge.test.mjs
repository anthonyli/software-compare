import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const read=p=>fs.readFileSync(new URL('../../'+p,import.meta.url),'utf8');
const json=p=>JSON.parse(read(p));
const cat=json('categories/team-project-management.json');
const sources={ 'self-hosted-project-management':['openproject','plane','taiga','redmine','leantime','kanboard'], 'cloud-team-project-management':['jira-cloud','linear','trello','asana-work-management','clickup','monday-work-management'] };
test('merged project management retains all 12 records, original deployment differences and direct alias URLs',()=>{
  assert.deepEqual(cat.products.map(p=>p.id),Object.values(sources).flat());
  assert.equal(cat.products.length,12);
  const redirects=read('site/public/_redirects').split(/\r?\n/);
  for(const [old,ids] of Object.entries(sources)){
    assert.equal(fs.existsSync(new URL('../../categories/'+old+'.json',import.meta.url)),false);
    for(const suffix of ['', '/']){
      assert.ok(redirects.includes('/c/'+old+suffix+' /c/team-project-management/ 301'));
      for(const id of ids)assert.ok(redirects.includes('/p/'+old+'/'+id+suffix+' /p/team-project-management/'+id+'/ 301'));
    }
    for(const id of ids){
      const p=cat.products.find(p=>p.id===id);
      assert.equal(p.features.self_host.value,old==='self-hosted-project-management'?'yes':'no');
      assert.ok(p.sources.length);assert.ok(p.collected_at);
      assert.deepEqual(Object.keys(p.features),cat.features.map(f=>f.key));
      if(old==='self-hosted-project-management'){
        assert.equal(p.features.free.value,'unknown');assert.equal(p.features.automation.value,'unknown');
      }
    }
  }
  assert.match(read('site/src/pages/c/[slug].astro'),/name="deployment"/);
  assert.match(read('site/src/pages/search-index.json.ts'),/开源自建项目管理/);
});
