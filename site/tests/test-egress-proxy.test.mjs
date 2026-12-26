import {test} from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import net from 'node:net';
import fs from 'node:fs/promises';
import {startTestEgressProxy,TEST_EGRESS_PROXY,TEST_EGRESS_DENIAL} from '../scripts/test-egress-proxy.mjs';

test('browser test egress guard denies HTTP and CONNECT without upstream resolution',async(t)=>{
  const server=await startTestEgressProxy(0);
  t.after(()=>new Promise((resolve,reject)=>server.close(err=>err?reject(err):resolve())));
  assert.equal(server.address().address,'127.0.0.1');
  const port=server.address().port;
  const result=await new Promise((resolve,reject)=>{
    const req=http.request({host:'127.0.0.1',port,path:'http://network-must-not-be-contacted.invalid/asset.js',headers:{Host:'network-must-not-be-contacted.invalid'}},res=>{
      let body='';res.setEncoding('utf8');res.on('data',d=>body+=d);res.on('end',()=>resolve({status:res.statusCode,body}));
    });
    req.on('error',reject);req.end();
  });
  assert.deepEqual(result,{status:403,body:TEST_EGRESS_DENIAL});
  for(const message of [
    'CONNECT network-must-not-be-contacted.invalid:443 HTTP/1.1\r\nHost: network-must-not-be-contacted.invalid:443\r\n\r\n',
    'GET http://network-must-not-be-contacted.invalid/ HTTP/1.1\r\nHost: network-must-not-be-contacted.invalid\r\nUpgrade: websocket\r\nConnection: Upgrade\r\n\r\n',
  ]){
    const response=await new Promise((resolve,reject)=>{
      const socket=net.connect(port,'127.0.0.1',()=>socket.write(message));let body='';
      socket.setEncoding('utf8');socket.setTimeout(3000,()=>socket.destroy(new Error('Proxy did not close denied tunnel')));
      socket.on('data',d=>body+=d);socket.on('end',()=>resolve(body));socket.on('error',reject);
    });
    assert.match(response,/^HTTP\/1\.1 403 Forbidden\r\n/);
  }
});

test('browser and local server share a deny-only proxy without changing deployment configuration',async()=>{
  assert.deepEqual(TEST_EGRESS_PROXY,{server:'http://127.0.0.1:8789',bypass:'127.0.0.1,localhost'});
  const [config,server,workflow,native]=await Promise.all([
    fs.readFile(new URL('../playwright.config.ts',import.meta.url),'utf8'),
    fs.readFile(new URL('../scripts/test-server.mjs',import.meta.url),'utf8'),
    fs.readFile(new URL('../../.github/workflows/deploy.yml',import.meta.url),'utf8'),
    fs.readFile(new URL('./browser/labs-scenarios.spec.ts',import.meta.url),'utf8'),
  ]);
  assert.match(config,/proxy:TEST_EGRESS_PROXY/);
  assert.match(config,/workers:1/);
  assert.match(server,/startTestEgressProxy\(\)/);
  assert.ok(server.indexOf('await startTestEgressProxy()')<server.indexOf("spawn('npm'"));
  assert.match(native,/--proxy-server=\$\{TEST_EGRESS_PROXY\.server\}/);
  assert.match(native,/--proxy-bypass-list=/);
  assert.match(workflow,/timeout-minutes: 45/);
  assert.ok(workflow.indexOf('npm run test:e2e')<workflow.indexOf('node scripts/deploy.mjs'));
});
