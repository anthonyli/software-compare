import fs from 'node:fs/promises';
import {spawn,spawnSync} from 'node:child_process';
import {startTestEgressProxy} from './test-egress-proxy.mjs';
const state='.wrangler/test-state';
await fs.rm(state,{recursive:true,force:true});
const result=spawnSync('npm',['exec','wrangler','--','d1','migrations','apply','DB','--local','--persist-to',state],{stdio:'inherit'});
if(result.status!==0) process.exit(result.status || 1);
// Start the loopback-only deny proxy before announcing readiness from Wrangler.
const egressProxy=await startTestEgressProxy();
const child=spawn('npm',['exec','wrangler','--','pages','dev','dist','--port','8788','--persist-to',state,'--binding','COOKIE_SECRET=only-for-local-tests-never-use-this-secret-in-production'],{stdio:'inherit'});
for(const signal of ['SIGTERM','SIGINT']) process.on(signal,()=>child.kill(signal));
child.once('error',error=>{console.error(error);egressProxy.close();process.exitCode=1;});
child.once('exit',(code,signal)=>{egressProxy.close();process.exitCode=code ?? (signal ? 1 : 0);});
