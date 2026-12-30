import {test,expect} from '@playwright/test';

test('merged comparison bookmarks serve exact 301s and reachable destinations',async({request})=>{
 const pairs=[
  ['/c/self-hosted-project-management','/c/team-project-management/'],
  ['/p/self-hosted-project-management/openproject','/p/team-project-management/openproject/'],
  ['/c/cloud-team-project-management','/c/team-project-management/'],
  ['/p/cloud-team-project-management/linear','/p/team-project-management/linear/'],
  ['/c/website-cms','/c/content-management-systems/'],
  ['/p/website-cms/wordpress','/p/content-management-systems/wordpress/'],
  ['/c/headless-cms','/c/content-management-systems/'],
  ['/p/headless-cms/strapi','/p/content-management-systems/strapi/'],
 ] as const;
 for(const [oldPath,newPath] of pairs){
  for(const suffix of ['','/']){
   const response=await request.get(oldPath+suffix,{maxRedirects:0});
   expect(response.status(),oldPath+suffix).toBe(301);
   const target=new URL(response.headers().location,response.url());
   expect(target.origin).toBe(new URL(response.url()).origin);
   expect(target.pathname+target.search+target.hash).toBe(newPath);
   await response.dispose();
  }
  const result=await request.get(newPath,{maxRedirects:0});
  expect(result.status(),newPath).toBe(200);
  await result.dispose();
 }
});
