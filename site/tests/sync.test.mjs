import {test} from 'node:test';
import assert from 'node:assert/strict';
import {repositoryKey,syncRepositories,loadRepositories} from '../../scripts/sync-github.mjs';
const now='2026-11-13T02:00:00.000Z';
const repo={stargazers_count:42,archived:false,pushed_at:'2026-11-12T01:00:00Z'};
const release={tag_name:'v2.0',published_at:'2026-11-12T20:00:00Z',draft:false,prerelease:false};
const previous={last_success_at:'2026-11-12T02:00:00Z',repositories:{'a/b':{status:'ok',synced_at:'2026-11-12T02:00:00Z',repository:{stars:10,archived:true,pushed_at:null},release:{tag:'v1',published_at:now},repo_etag:'r1',release_etag:'v1'}}};
const run=(fetchImpl,extra={})=>syncRepositories({repositories:['a/b'],previous,now,fetchImpl,delayMs:0,sleep:async()=>{},...extra});
test('only official GitHub repository URLs are accepted',()=>{
 assert.equal(repositoryKey('https://github.com/ShareX/ShareX/'),'sharex/sharex');
 for(const url of ['https://github.com.evil/a/b','https://github.com/a/b/tree/main','javascript:alert(1)']) assert.equal(repositoryKey(url),null);
});
test('repository sources load and deduplicate across categories',async()=>{
 const repos=await loadRepositories(new URL('../../',import.meta.url).pathname);
 assert(repos.length>100);assert.equal(repos.filter(r=>r==='sharex/sharex').length,1);
});
test('successful run updates validated facts and timestamps',async()=>{
 const result=await run(async url=>Response.json(url.endsWith('/latest')?release:repo));
 assert.equal(result.snapshot.repositories['a/b'].repository.stars,42);
 assert.equal(result.snapshot.repositories['a/b'].release.tag,'v2.0');
 assert.equal(result.snapshot.last_success_at,now);
 assert.deepEqual(result.summary,{total:1,succeeded:1,pending:0});
 assert.equal(previous.repositories['a/b'].repository.stars,10);
});
test('304 preserves facts and sends both conditional headers',async()=>{
 const headers=[];
 const result=await run(async(url,options)=>{headers.push(options.headers['If-None-Match']);return new Response(null,{status:304});});
 assert.deepEqual(headers,['r1','v1']);
 assert.equal(result.snapshot.repositories['a/b'].repository.stars,10);
 assert.equal(result.snapshot.repositories['a/b'].synced_at,now);
});
test('missing Release is not treated as stopped maintenance',async()=>{
 const result=await run(async url=>url.endsWith('/latest')?new Response(null,{status:404}):Response.json(repo));
 assert.equal(result.snapshot.repositories['a/b'].release,null);
 assert.equal(result.snapshot.repositories['a/b'].status,'ok');
 assert(!('maintenance_status' in result.snapshot.repositories['a/b']));
});
test('repository 404 and invalid schema retain last confirmed values',async()=>{
 for(const response of [()=>new Response(null,{status:404}),()=>Response.json({...repo,stargazers_count:'42'})]) {
  const result=await run(async()=>response());
  const entry=result.snapshot.repositories['a/b'];
  assert.equal(entry.status,'pending');assert.equal(entry.repository.stars,10);assert.equal(entry.synced_at,previous.repositories['a/b'].synced_at);
  assert.equal(result.snapshot.last_success_at,previous.last_success_at);
 }
});
test('release failure does not partially overwrite a repository snapshot',async()=>{
 const result=await run(async url=>url.endsWith('/latest')?new Response(null,{status:500}):Response.json(repo));
 assert.equal(result.snapshot.repositories['a/b'].repository.stars,10);
 assert.equal(result.snapshot.repositories['a/b'].status,'pending');
});
test('rate limits stop further network calls and preserve old data',async()=>{
 let calls=0;
 const result=await run(async()=>{calls++;return new Response(null,{status:429});},{repositories:['a/b','c/d']});
 assert.equal(calls,1);assert.equal(result.summary.pending,2);
 assert.equal(result.snapshot.repositories['a/b'].repository.stars,10);
 assert.equal(result.snapshot.repositories['c/d'].status,'pending');
});

// The fake clock never calls the network and includes response time and early
// timer wakeups. No request may be dispatched concurrently.
function paceFixture({latency=270,early=false,respond=()=>new Response(null,{status:304})}={}) {
 let clock=0,active=0;
 const starts=[],waits=[],calls=[];
 return {
   starts,waits,calls,time:()=>clock,
   args:{
     monotonic:()=>clock,
     sleep:async ms=>{waits.push(ms);clock+=early&&ms>1?ms-0.1:ms;},
     fetchImpl:async(url,options)=>{
       assert.equal(active,0,'network calls remain serial');
       active++;
       try {
         starts.push(clock);
         calls.push({url,conditional:options.headers['If-None-Match']});
         await Promise.resolve();
         clock+=latency;
         return respond(url,calls.length);
       } finally { active--; }
     }
   }
 };
}
function assertIntervals(starts,min=300) {
 for(let i=1;i<starts.length;i++) assert.ok(starts[i]-starts[i-1]>=min,`dispatch interval at ${i}`);
}
test('full cached pass remains serial, conditional, complete and evenly paced',async()=>{
 const repositories=Array.from({length:1109},(_,i)=>`org/repo-${i}`);
 const fixture=paceFixture();
 const cached=previous.repositories['a/b'];
 const old={last_success_at:previous.last_success_at,repositories:Object.fromEntries(repositories.map(k=>[k,cached]))};
 const result=await syncRepositories({repositories,previous:old,now,...fixture.args});
 assert.deepEqual(result.summary,{total:1109,succeeded:1109,pending:0});
 assert.equal(fixture.calls.length,2218);
 assertIntervals(fixture.starts);
 const expected= repositories.flatMap(k=>[
   {url:`https://api.github.com/repos/${k}`,conditional:'r1'},
   {url:`https://api.github.com/repos/${k}/releases/latest`,conditional:'v1'}
 ]);
 assert.deepEqual(fixture.calls,expected);
 for(const k of repositories) {
   assert.deepEqual(result.snapshot.repositories[k].repository,cached.repository);
   assert.deepEqual(result.snapshot.repositories[k].release,cached.release);
   assert.equal(result.snapshot.repositories[k].synced_at,now);
 }
 assert.equal(result.snapshot.last_success_at,now);
 assert.equal(fixture.time(),(2218-1)*300+270);
});
test('slow responses count toward dispatch interval without post-response sleeps',async()=>{
 const fixture=paceFixture({latency:550});
 const result=await syncRepositories({repositories:['a/b'],previous,now,...fixture.args});
 assert.equal(result.summary.succeeded,1);
 assert.deepEqual(fixture.starts,[0,550]);
 assert.deepEqual(fixture.waits,[]);
});
test('fast responses and early timer wakeups never dispatch too soon',async()=>{
 const fixture=paceFixture({latency:25.4,early:true});
 const result=await syncRepositories({repositories:['a/b'],previous,now,...fixture.args});
 assert.equal(result.summary.succeeded,1);
 assertIntervals(fixture.starts);
 assert.ok(fixture.waits.length>0);
});
test('network and 5xx backoff remain distinct from normal pacing',async()=>{
 const fixture=paceFixture({respond:(_url,call)=>{
   if(call===1) throw Error('simulated network error');
   if(call===2) return new Response(null,{status:503});
   return new Response(null,{status:304});
 }});
 const result=await syncRepositories({repositories:['a/b'],previous,now,...fixture.args});
 assert.equal(result.summary.succeeded,1);
 assert.equal(fixture.calls.length,4);
 assertIntervals(fixture.starts);
 assert.ok(fixture.waits.includes(1000));
 assert.ok(fixture.waits.includes(2000));
});
for(const responseStatus of [401,403,429]) test(`paced ${responseStatus} stops without later dispatches and preserves facts`,async()=>{
 const fixture=paceFixture({respond:()=>new Response(null,{status:responseStatus})});
 const result=await syncRepositories({repositories:['a/b','c/d'],previous,now,...fixture.args});
 assert.equal(fixture.calls.length,1);
 assert.deepEqual(fixture.waits,[]);
 assert.deepEqual(result.summary,{total:2,succeeded:0,pending:2});
 assert.deepEqual(result.snapshot.repositories['a/b'].repository,previous.repositories['a/b'].repository);
 assert.equal(result.snapshot.repositories['a/b'].synced_at,previous.repositories['a/b'].synced_at);
 assert.match(result.snapshot.repositories['c/d'].error,/Deferred/);
});

test('pace reduction preserves complete snapshot and request sequence across mixed outcomes',async()=>{
 const repositories=Array.from({length:1109},(_,i)=>`org/repo-${i}`);
 const cached=previous.repositories['a/b'];
 const old={last_success_at:previous.last_success_at,repositories:Object.fromEntries(repositories.map(k=>[k,cached]))};
 async function simulate(delayMs){
  const f=paceFixture({latency:270,respond:(url,n)=>{
   if(n===20)throw Error('mock network error');
   if(n===38)return new Response(null,{status:503});
   if(n===64)return new Response(null,{status:404});
   if(n===80)return Response.json(release,{headers:{etag:'v2'}});
   if(n===140)return new Response(null,{status:429});
   return new Response(null,{status:304});
  }});
  const result=await syncRepositories({repositories,previous:old,now,delayMs,...f.args});
  assertIntervals(f.starts,delayMs);
  return {result,calls:f.calls,time:f.time()};
 }
 const before=await simulate(400),after=await simulate(300);
 assert.deepEqual(after.result,before.result);
 assert.deepEqual(after.calls,before.calls);
 assert.equal(after.calls.length,140);
 assert.equal(after.result.summary.pending,1041);
 assert(after.time<before.time);
});
