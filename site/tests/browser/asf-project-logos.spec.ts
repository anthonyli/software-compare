import {test,expect} from '@playwright/test';
const entries=[
  [
    "api-gateways",
    "apache-apisix",
    "https://apisix.apache.org/"
  ],
  [
    "binary-serialization",
    "apache-avro",
    "https://avro.apache.org/"
  ],
  [
    "code-editors",
    "netbeans",
    "https://netbeans.apache.org/"
  ],
  [
    "data-integration",
    "apache-nifi",
    "https://nifi.apache.org/"
  ],
  [
    "data-integration",
    "apache-seatunnel",
    "https://seatunnel.apache.org/"
  ],
  [
    "message-brokers",
    "apache-kafka",
    "https://kafka.apache.org/"
  ],
  [
    "service-discovery-config",
    "apache-zookeeper",
    "https://zookeeper.apache.org/"
  ],
  [
    "remote-desktop",
    "guacamole",
    "https://guacamole.apache.org/"
  ],
  [
    "analytical-databases",
    "apache-doris",
    "https://doris.apache.org/"
  ],
  [
    "message-brokers",
    "apache-pulsar",
    "https://pulsar.apache.org/"
  ]
] as const;
for(const [category,id,href] of entries) test(`link-only ASF mark ${id} links solely to its official project`,async({page})=>{
 await page.route('**/api/votes?*',r=>r.fulfill({json:{votes:[]}}));
 for(const [width,scope] of [[1280,'#matrix'],[390,'#card-list']] as const){
  await page.setViewportSize({width,height:900}); await page.goto(`/c/${category}/`);
  const row=page.locator(`${scope} [data-product-id="${id}"]`).first();
  const badge=row.locator('a[data-product-logo="verified"]');
  await badge.scrollIntoViewIfNeeded(); await expect(badge).toBeVisible();
  await expect(badge).toHaveAttribute('href',href); await expect(badge).toHaveAttribute('rel','noopener noreferrer');
  await expect(badge).not.toHaveAttribute('aria-hidden','true');
  const logo=badge.locator('img');
  await expect(logo).toHaveAttribute('src',`/product-logos/${id}.webp`);
  await expect.poll(()=>logo.evaluate((el:HTMLImageElement)=>[el.naturalWidth,el.naturalHeight])).toEqual([128,128]);
  await expect(row.locator(`a[href="/p/${category}/${id}/"]`).first()).toBeVisible();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 }
 await page.goto(`/p/${category}/${id}/`);
 const badge=page.locator('.detail-hero a[data-product-logo="verified"]');
 await expect(badge).toBeVisible(); await expect(badge).toHaveAttribute('href',href);
 await expect(badge.locator('img')).toHaveAttribute('src',`/product-logos/${id}.webp`);
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});

test('central bilingual attribution links to ASF and every official project',async({page})=>{
 await page.goto('/terms/');
 const notice=page.locator('[data-asf-attribution]');
 await expect(notice).toBeVisible();
 await expect(notice.locator('a[href="https://www.apache.org/"]')).toBeVisible();
 for(const [,id,href] of entries) {
  const link=notice.locator(`a[data-asf-project][href="${href}"]`);
  await expect(link).toBeVisible();
  await expect(link).not.toBeEmpty();
 }
 for(const lang of ['zh-CN','en']){
  await page.locator(`[data-lang="${lang}"]`).click();
  await expect(notice).toContainText(lang==='zh-CN'?'Apache 软件基金会':'The Apache Software Foundation',{useInnerText:true});
  for(const [,id,href] of entries) await expect(notice.locator(`a[data-asf-project][href="${href}"]`)).toBeVisible();
 }
});
