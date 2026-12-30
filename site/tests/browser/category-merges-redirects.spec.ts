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
  ['/c/oci-container-registries','/c/artifact-registries/'],
  ['/p/oci-container-registries/harbor','/p/artifact-registries/harbor/'],
  ['/p/oci-container-registries/zot-registry','/p/artifact-registries/zot-registry/'],
  ['/p/oci-container-registries/distribution-registry','/p/artifact-registries/distribution-registry/'],
  ['/p/oci-container-registries/project-quay','/p/artifact-registries/project-quay/'],
  ['/c/package-artifact-repositories','/c/artifact-registries/'],
  ['/p/package-artifact-repositories/nexus-repository','/p/artifact-registries/nexus-repository/'],
  ['/p/package-artifact-repositories/jfrog-artifactory','/p/artifact-registries/jfrog-artifactory/'],
  ['/p/package-artifact-repositories/verdaccio','/p/artifact-registries/verdaccio/'],
  ['/p/package-artifact-repositories/proget','/p/artifact-registries/proget/'],
  ['/p/package-artifact-repositories/pulp','/p/artifact-registries/pulp/'],
  ['/p/antivirus-security/lulu','/p/application-firewalls/lulu/'],
  ['/p/antivirus-security/opensnitch','/p/application-firewalls/opensnitch/'],
  ['/p/antivirus-security/portmaster','/p/application-firewalls/portmaster/'],
  ['/p/remote-desktop/scrcpy','/p/mobile-screen-mirroring/scrcpy/'],
  ['/p/cleaners/dua-cli','/p/disk-space-analyzers/dua-cli/'],
  ['/p/cleaners/windirstat','/p/disk-space-analyzers/windirstat/'],
  ['/p/cleaners/ncdu','/p/disk-space-analyzers/ncdu/'],
  ['/p/cleaners/gdu','/p/disk-space-analyzers/gdu/'],
  ['/p/cleaners/czkawka','/p/duplicate-file-finders/czkawka/'],
  ['/p/cleaners/dupeguru','/p/duplicate-file-finders/dupeguru/'],
  ['/p/cleaners/fclones','/p/duplicate-file-finders/fclones/'],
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
