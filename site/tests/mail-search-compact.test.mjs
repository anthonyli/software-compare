import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {prepareSearchIndex,searchCatalog} from '../src/lib/search.mjs';
import {searchAgentCatalog} from '../worker/agent-search.mjs';
const en=JSON.parse(readFileSync(new URL('../src/i18n/email-clients-en.json',import.meta.url),'utf8'));
const rows=['email-clients','transactional-email'].flatMap(slug=>{
 const category=JSON.parse(readFileSync(new URL('../../categories/'+slug+'.json',import.meta.url),'utf8'));
 return category.products.map(p=>({...p,category_name:category.category_name_zh,search_description:[p.summary,en[p.summary]].filter(Boolean).join(' ')}));
});
const index=prepareSearchIndex(rows);
const ids=(query,limit)=>searchCatalog(index,query,limit).map(p=>p.id);
test('three verified compact email queries use the existing spaced ranking only on miss',()=>{
 for(const [compact,spaced,first] of [['Gmail邮件客户端','Gmail 邮件客户端','mimestream'],['苹果邮件客户端','苹果 邮件客户端','apple-mail'],['邮件API','邮件 API','sendgrid'],[' ＧＭＡＩＬ邮件客户端 ','Gmail 邮件客户端','mimestream']]){
  const result=ids(spaced,12);
  assert(result.length>0,spaced);assert.equal(result[0],first,spaced);
  assert.deepEqual(ids(compact,12),result,compact);
  assert.deepEqual(ids(compact,1),result.slice(0,1),compact);
  assert.deepEqual(ids(compact,0),[],compact);
  assert.deepEqual(searchAgentCatalog(index,compact,12),searchCatalog(index,compact,12),compact);
 }
});
test('existing matches, inclusion questions and extra constraints are preserved',()=>{
 assert.equal(ids('Mimestream')[0],'mimestream');
 assert.equal(ids('Apple Mail')[0],'apple-mail');
 assert.equal(ids('验证邮件')[0],'resend');
 assert(ids('邮件客户端').includes('thunderbird'));
 assert(ids('邮件').includes('resend'));
 assert.deepEqual(ids('Mimestream 有收录吗？'),['mimestream']);
 for(const q of ['不支持Gmail邮件客户端','苹果邮件客户端免费','邮件API但不要云服务','Gmail邮件客户端Linux','不是邮件API','邮仵API'])assert.deepEqual(ids(q),[],q);
 const exact={name:'Gmail邮件客户端',id:'literal-product'};
 assert.equal(searchCatalog(prepareSearchIndex([exact,...rows]),'Gmail邮件客户端')[0],exact);
 const existing={name:'Existing',id:'existing',summary:'邮件API'};
 assert.deepEqual(searchCatalog(prepareSearchIndex([existing,...rows]),'邮件API').map(p=>p.id),['existing']);
});
