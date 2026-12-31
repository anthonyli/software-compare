import {test, expect} from '@playwright/test';
const records=[
  {
    "id": "xmake",
    "category": [
      "native-build-tools"
    ],
    "dimensions": [
      256,
      256
    ],
    "source": "https://xmake.io/assets/img/logo.png",
    "sha256": "d2c6d9cad231b7deee2bc73ec5bfc58de24b32e6910773df538c9bb98984efad"
  },
  {
    "id": "victoriametrics",
    "category": [
      "infrastructure-metrics-monitoring",
      "time-series-databases"
    ],
    "dimensions": [
      404,
      466
    ],
    "source": "https://github.com/VictoriaMetrics/VictoriaMetrics/blob/master/VM_logo.zip",
    "sha256": "f1c040d1c058e8f04305f422550d68c19f730469382be0cad95128393eb4c271"
  },
  {
    "id": "pulumi",
    "category": [
      "infrastructure-as-code"
    ],
    "dimensions": [
      1024,
      1024
    ],
    "source": "https://brand.pulumi.com/pulumi-brand-assets.zip",
    "sha256": "80fd35de547722ba77c59128a6aadee923e9eaea3b727e14e6f621ea79f1b549",
    "href": "https://www.pulumi.com/"
  },
  {
    "id": "ag2",
    "category": [
      "agent-development-frameworks"
    ],
    "dimensions": [
      64,
      64
    ],
    "source": "https://raw.githubusercontent.com/ag2ai/brand-assets/2fffc84eb4b0b2899023f6d0872dffec6d1bda4b/logos/AG2_64x64_Black.png",
    "sha256": "9fdae3548c36ebde4958312503944d30a0f4bb884845e148fbec11c891d91843"
  }
] as const;
for(const row of records) test('batch 21 original product mark '+row.id,async({page})=>{
 await page.route('**/api/votes?*',route=>route.fulfill({json:{votes:[]}}));
 const verify=async(logo:import('@playwright/test').Locator)=>{
  await expect(logo).toHaveCount(1);
  await logo.scrollIntoViewIfNeeded();
  await expect(logo).toBeVisible();
  const img=logo.locator('img');
  await expect(img).toHaveAttribute('src',`/product-logos/${row.id}.png`);
  await expect.poll(()=>img.evaluate((el:HTMLImageElement)=>[el.naturalWidth,el.naturalHeight])).toEqual([...row.dimensions]);
  if(row.id==='pulumi'){
   await expect(logo).toHaveAttribute('href','https://www.pulumi.com/');
   await expect(logo).toHaveAttribute('rel','noopener noreferrer');
   await expect(logo).not.toHaveAttribute('aria-hidden','true');
   expect(await logo.evaluate(el=>el.parentElement?.closest('a')===null)).toBe(true);
  }else await expect(logo).toHaveAttribute('aria-hidden','true');
  const g=await logo.evaluate(el=>{
   const b=el.getBoundingClientRect(),i=el.querySelector('img')!.getBoundingClientRect();
   return {box:b.width,height:b.height,img:i.width,imgHeight:i.height,border:getComputedStyle(el).borderTopWidth,background:getComputedStyle(el).backgroundColor};
  });
  if(row.id==='pulumi'||row.id==='victoriametrics'||row.id==='ag2'){
   expect(g.border).toBe('0px');expect(g.background).toBe('rgba(0, 0, 0, 0)');
  }
  if(row.id==='victoriametrics')expect(g.imgHeight).toBeLessThanOrEqual(g.height/2+0.1);
  if(row.id==='pulumi'){
   const markHeight=g.imgHeight*542/1024;expect(markHeight).toBeGreaterThanOrEqual(20);
   expect((g.height-markHeight)/2+0.1).toBeGreaterThanOrEqual(markHeight/2);
  }
 };
 for(const [width,scope] of [[1280,'#matrix'],[390,'#card-list']] as const)
  for(const category of row.category){
   await page.setViewportSize({width,height:900});
   await page.goto(`/c/${category}/`);
   const entry=page.locator(`${scope} [data-product-id="${row.id}"]`);
   await verify(entry.locator('[data-product-logo="verified"]'));
   await expect(entry.locator(`a[href="/p/${category}/${row.id}/"]`).first()).toBeVisible();
   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
   await page.goto(`/p/${category}/${row.id}/`);
   await verify(page.locator('.detail-hero [data-product-logo="verified"]'));
   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  }
});

for(const [id,category,href] of [
 ['mocha','javascript-unit-testing','https://mochajs.org/'],
 ['webdriverio','web-e2e-testing','https://webdriver.io/']
] as const) test('OpenJS mark is a direct project link with separate trademark notice: '+id,async({page})=>{
 await page.route('**/api/votes?*',route=>route.fulfill({json:{votes:[]}}));
 for(const [width,scope] of [[1280,'#matrix'],[390,'#card-list']] as const){
  await page.setViewportSize({width,height:900});
  await page.goto('/c/'+category+'/');
  const row=page.locator(scope+' [data-product-id="'+id+'"]');
  const logo=row.locator('[data-product-logo="verified"]');
  await expect(logo).toBeVisible();
  await expect(logo).toHaveAttribute('href',href);
  await expect(logo.locator('img')).toHaveAttribute('src','/product-logos/'+id+'.webp');
  await expect(row.locator('[data-product-trademark="'+id+'"]')).toHaveText('™');
  const verify=async(l:typeof logo)=>{
   await expect(l.locator('.product-logo-trademark')).toHaveText('™');
   expect(await l.evaluate(el=>!el.parentElement?.closest('a'))).toBe(true);
   await expect.poll(()=>l.locator('img').evaluate((el:HTMLImageElement)=>el.naturalWidth)).toBe(192);
   const g=await l.evaluate(el=>{
    const a=el.querySelector('img')!.getBoundingClientRect(),b=el.querySelector('.product-logo-trademark')!.getBoundingClientRect();
    return {imageRight:a.right,noticeLeft:b.left,actualWidth:a.width};
   });
   expect(g.imageRight).toBeLessThanOrEqual(g.noticeLeft+0.5);
   expect(g.actualWidth).toBeGreaterThanOrEqual(30);
  };
  await verify(logo);
  await expect(row.locator('a[href="/p/'+category+'/'+id+'/"]').first()).toBeVisible();
  await page.goto('/p/'+category+'/'+id+'/');
  await expect(page.locator('.detail-hero h1 [data-product-trademark="'+id+'"]')).toHaveText('™');
  await verify(page.locator('.detail-hero [data-product-logo="verified"]'));
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 }
});

test('Starlight exact standalone small mark is unframed and links to own project',async({page})=>{
 await page.route('**/api/votes?*',r=>r.fulfill({json:{votes:[]}}));
 for(const [width,scope] of [[1280,'#matrix'],[390,'#card-list']] as const){
  await page.setViewportSize({width,height:900});
  await page.goto('/c/documentation-site-generators/');
  const row=page.locator(scope+' [data-product-id="starlight"]');
  const verify=async(logo:import('@playwright/test').Locator)=>{
   await expect(logo).toBeVisible();
   await expect(logo).toHaveAttribute('href','https://starlight.astro.build/');
   await expect(logo).toHaveAttribute('rel','noopener noreferrer');
   await expect(logo.locator('img')).toHaveAttribute('src','/product-logos/starlight.webp');
   await expect.poll(()=>logo.locator('img').evaluate((el:HTMLImageElement)=>el.naturalWidth)).toBe(192);
   const g=await logo.evaluate(el=>{
    const l=el.getBoundingClientRect(),i=el.querySelector('img')!.getBoundingClientRect(),s=getComputedStyle(el);
    return {w:l.width,h:l.height,iw:i.width,ih:i.height,border:s.borderTopWidth,bg:s.backgroundColor,nested:!!el.parentElement?.closest('a')};
   });
   expect(g.nested).toBe(false);
   expect(g.border).toBe('0px');expect(g.bg).toBe('rgba(0, 0, 0, 0)');
   expect(g.iw).toBeGreaterThanOrEqual(24);expect(g.ih).toBeGreaterThanOrEqual(24);
   expect((g.w-g.iw)/2+0.1).toBeGreaterThanOrEqual(g.iw/2);
   expect((g.h-g.ih)/2+0.1).toBeGreaterThanOrEqual(g.ih/2);
  };
  await verify(row.locator('[data-product-logo="verified"]'));
  await expect(row.locator('a[href="/p/documentation-site-generators/starlight/"]').first()).toBeVisible();
  await page.goto('/p/documentation-site-generators/starlight/');
  await verify(page.locator('.detail-hero [data-product-logo="verified"]'));
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 }
});

test('Apache bRPC linked original artwork only uses its own official dark navbar color',async({page})=>{
 await page.route('**/api/votes?*',r=>r.fulfill({json:{votes:[]}}));
 for(const [width,scope] of [[1280,'#matrix'],[390,'#card-list']] as const){
  await page.setViewportSize({width,height:900});
  await page.goto('/c/rpc-frameworks/');
  const row=page.locator(scope+' [data-product-id="apache-brpc"]');
  const verify=async(logo:import('@playwright/test').Locator)=>{
   await expect(logo).toBeVisible();
   await expect(logo).toHaveAttribute('href','https://brpc.apache.org/');
   await expect(logo.locator('img')).toHaveAttribute('src','/product-logos/apache-brpc.webp');
   await expect.poll(()=>logo.locator('img').evaluate((el:HTMLImageElement)=>[el.naturalWidth,el.naturalHeight])).toEqual([192,164]);
   const g=await logo.evaluate(el=>{
    const l=el.getBoundingClientRect(),i=el.querySelector('img')!.getBoundingClientRect(),s=getComputedStyle(el);
    return {w:l.width,h:l.height,iw:i.width,ih:i.height,border:s.borderTopWidth,bg:s.backgroundColor,nested:!!el.parentElement?.closest('a')};
   });
   expect(g.nested).toBe(false);
   expect(g.border).toBe('0px');expect(g.bg).toBe('rgb(21, 31, 53)');
   expect(g.iw).toBeGreaterThan(40);expect(g.ih).toBeGreaterThan(40);
   expect(g.iw).toBeLessThanOrEqual(g.w*.8+0.1);expect(g.ih).toBeLessThanOrEqual(g.h*.8+0.1);
  };
  await verify(row.locator('[data-product-logo="verified"]'));
  await expect(row.locator('a[href="/p/rpc-frameworks/apache-brpc/"]').first()).toBeVisible();
  await page.goto('/p/rpc-frameworks/apache-brpc/');
  await verify(page.locator('.detail-hero [data-product-logo="verified"]'));
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 }
});

const cncfrecords=[
  {
    "id": "harbor",
    "name": "Harbor",
    "category": "artifact-registries",
    "source": "https://github.com/cncf/artwork/blob/main/projects/harbor/icon/color/harbor-icon-color.svg",
    "href": "https://goharbor.io/",
    "blob": "682254c303a60186ffeb63a165a5481e6926e7e4",
    "originalSha": "874d9348f306fddadc620f3029ab62545ac1054c53f7acf41e4b862a123d8391",
    "displaySha": "29c99fb8c7d0cc7067f41730a786d9b1e4b39bf31af2ae8a72232ea3c998fc32",
    "dimensions": [
      191,
      192
    ]
  },
  {
    "id": "jaeger",
    "name": "Jaeger",
    "category": "distributed-tracing",
    "source": "https://github.com/cncf/artwork/blob/main/projects/jaeger/icon/color/jaeger-icon-color.svg",
    "href": "https://www.jaegertracing.io/",
    "blob": "21ea678fdce7fd84e2fb58f184030fbae099921b",
    "originalSha": "8a0405c39367a378e9e2626dbd1a5c13a613f9e148cb2360c094ccc50c348ae1",
    "displaySha": "85842254caa479b4371a21839c9299e5267a09abc9e2f89d91e245482f3a0aec",
    "dimensions": [
      168,
      192
    ]
  },
  {
    "id": "nats-server",
    "name": "NATS",
    "category": "message-brokers",
    "source": "https://github.com/cncf/artwork/blob/main/projects/nats/icon/color/nats-icon-color.svg",
    "href": "https://nats.io/",
    "blob": "4a44b41a78d19c5e89f09e472ed7474e6b027321",
    "originalSha": "aeac64fac2ef4226a921508afc8097bd6300cdc9361779acdd19ec650a961992",
    "displaySha": "5920e35f91d96ecbe605ce21e47eb61251ef6571f98718f978b58a174587a9bd",
    "dimensions": [
      185,
      192
    ]
  },
  {
    "id": "keycloak",
    "name": "Keycloak",
    "category": "identity-platforms",
    "source": "https://github.com/cncf/artwork/blob/main/projects/keycloak/icon/color/keycloak-icon-color.svg",
    "href": "https://www.keycloak.org/",
    "blob": "44798d21c8b9bba777d6daefea655d5447bc0f5f",
    "originalSha": "488472bcd75c7cfe6442c8f2248cf0d7cb57d3faed00be9b59e1744a8cbd2ad2",
    "displaySha": "45e4e93da738fe24aa721ee91bce358fb56f9c1213eb44b66ff484f2583bc2c9",
    "dimensions": [
      192,
      173
    ]
  }
] as const;
for(const r of cncfrecords) test('CNCF direct project link and separate trademark notice '+r.id,async({page})=>{
 await page.route('**/api/votes?*',x=>x.fulfill({json:{votes:[]}}));
 for(const [width,scope] of [[1280,'#matrix'],[390,'#card-list']] as const){
  await page.setViewportSize({width,height:900});
  await page.goto('/c/'+r.category+'/');
  const row=page.locator(scope+' [data-product-id="'+r.id+'"]');
  const verify=async(l:import('@playwright/test').Locator)=>{
   await expect(l).toBeVisible();await expect(l).toHaveAttribute('href',r.href);
   await expect(l.locator('img')).toHaveAttribute('src','/product-logos/'+r.id+'.webp');
   await expect.poll(()=>l.locator('img').evaluate((el:HTMLImageElement)=>[el.naturalWidth,el.naturalHeight])).toEqual([...r.dimensions]);
   await expect(l.locator('.product-logo-trademark')).toHaveText('™');
   const g=await l.evaluate(el=>{
    const a=el.querySelector('img')!.getBoundingClientRect(),b=el.querySelector('.product-logo-trademark')!.getBoundingClientRect();
    return {right:a.right,left:b.left,w:a.width,nested:!!el.parentElement?.closest('a'),border:getComputedStyle(el).borderTopWidth};
   });
   expect(g.right).toBeLessThanOrEqual(g.left+0.5);expect(g.w).toBeGreaterThanOrEqual(30);expect(g.nested).toBe(false);expect(g.border).toBe('0px');
  };
  await verify(row.locator('[data-product-logo="verified"]'));
  await expect(row.locator('[data-product-trademark="'+r.id+'"]')).toHaveText('™');
  await expect(row.locator('a[href="/p/'+r.category+'/'+r.id+'/"]').first()).toBeVisible();
  await page.goto('/p/'+r.category+'/'+r.id+'/');
  await verify(page.locator('.detail-hero [data-product-logo="verified"]'));
  await expect(page.locator('.detail-hero h1 [data-product-trademark="'+r.id+'"]')).toHaveText('™');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 }
});
