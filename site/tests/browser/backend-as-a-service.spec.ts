import {test,expect} from '@playwright/test';
// Real Worker requests; dedicated TEST-NET client avoids cross-suite session limits.
test.use({extraHTTPHeaders:{'CF-Connecting-IP':'192.0.2.249'}});
test('BaaS quotas, language visibility and cover render on desktop and mobile',async({page})=>{
 for(const width of [1280,390]){
  await page.setViewportSize({width,height:900});await page.goto('/');
  const card=page.locator('a.dir-card[href="/c/backend-as-a-service/"]');await card.scrollIntoViewIfNeeded();await expect(card).toBeVisible();await expect.poll(()=>card.locator('img').evaluate((img:HTMLImageElement)=>img.complete&&img.naturalWidth>0)).toBe(true);
  await page.evaluate(()=>window.scrollTo(0,0));
  await expect.poll(()=>page.evaluate(()=>window.scrollY)).toBe(0);
  await page.screenshot({path:`../docs/design/previews/payment-page-baas-home-${width}.png`,fullPage:true});
  await page.goto('/c/backend-as-a-service/');
  for(const lang of ['zh-CN','en']){
   await page.locator(`[data-lang="${lang}"]`).click();
   const active=lang==='en'?'en':'zh',hidden=lang==='en'?'zh':'en';
   await expect(page.locator(`h1 .t-${active}`)).toBeVisible();await expect(page.locator(`h1 .t-${hidden}`)).toBeHidden();
   await expect(page.locator(`h1 .t-${active}`)).toHaveText(lang==='en'?'Backend as a service (BaaS)':'后端即服务（BaaS）');
   const list=page.locator(width===1280?'#matrix':'#card-list');
   for(const id of ['supabase-cloud','neon-cloud','appwrite-cloud','firebase']){
    const row=list.locator(`[data-product-id="${id}"]`);await expect(row).toBeVisible();const name=row.locator(width===1280?'.product-name':'.card-title');
    await expect(name.locator(`.t-${active}`)).toBeVisible();await expect(name.locator(`.t-${hidden}`)).toBeHidden();
    await expect(name.locator(`.t-${active}`)).toHaveText(id==='neon-cloud'?'Neon Cloud':id==='appwrite-cloud'?'Appwrite Cloud':id==='firebase'?'Firebase':'Supabase Cloud');
    await row.locator('details summary').click();
   }
   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
   await page.evaluate(()=>window.scrollTo(0,0));
   await expect.poll(()=>page.evaluate(()=>window.scrollY)).toBe(0);
   await page.screenshot({path:`../docs/design/previews/payment-page-baas-${active}-${width}.png`,fullPage:true});
   for(const id of ['supabase-cloud','neon-cloud','appwrite-cloud','firebase']){
    const detail=list.locator(`[data-product-id="${id}"] details`);
    await detail.locator('summary').click();
    await expect(detail).not.toHaveAttribute('open');
   }
  }
 }
 await page.goto('/p/backend-as-a-service/supabase-cloud/');
 for(const lang of ['zh-CN','en']){
  await page.locator(`[data-lang="${lang}"]`).click();
  const active=lang==='en'?'en':'zh',hidden=lang==='en'?'zh':'en';
  await expect(page.locator(`h1 .t-${active}`)).toBeVisible();
  await expect(page.locator(`h1 .t-${hidden}`)).toBeHidden();
  await expect(page.locator(`h1 .t-${active}`)).toHaveText('Supabase Cloud');
  const featureNotes=page.locator('.feature-row p');
  await expect(featureNotes).toHaveCount(6);
  const englishEvidence=['500MB','Compute Hours','inactivity','backups','current contract','signup was not tested'];
  for(let i=0;i<6;i++){
   const note=featureNotes.nth(i);
   await expect(note.locator(`.t-${active}`)).toBeVisible();
   await expect(note.locator(`.t-${hidden}`)).toBeHidden();
   if(lang==='en'){
    await expect(note.locator('.t-en')).not.toHaveText(/[\u4e00-\u9fff]/);
    await expect(note.locator('.t-en')).toContainText(englishEvidence[i]);
   }
  }
  const limits=page.locator('.price-panel > .mt-5 p');
  await expect(limits.locator(`.t-${active}`)).toBeVisible();
  await expect(limits.locator(`.t-${hidden}`)).toBeHidden();
  await expect(limits.locator(`.t-${active}`)).toContainText('500MB');
  const overage=page.locator('.feature-row p').filter({hasText:'Compute Hours'});
  await expect(overage).toHaveCount(1);
  await expect(overage.locator(`.t-${active}`)).toBeVisible();
  await expect(overage.locator(`.t-${hidden}`)).toBeHidden();
  await expect(overage.locator(`.t-${active}`)).toContainText(lang==='en'?'Compute Hours are not covered by the Spend Cap':'Compute Hours不受Spend Cap保护');
  await page.evaluate(()=>window.scrollTo(0,0));
  await expect.poll(()=>page.evaluate(()=>window.scrollY)).toBe(0);
  await page.screenshot({path:lang==='en'?'../docs/design/previews/payment-page-baas-detail.png':'../docs/design/previews/payment-page-baas-detail-zh.png',fullPage:true});
 }
});

test('Neon detail renders all public English and Chinese notes visibly',async({page})=>{
 await page.setViewportSize({width:390,height:900});await page.goto('/p/backend-as-a-service/neon-cloud/');
 for(const lang of ['zh-CN','en']){
  await page.locator(`[data-lang="${lang}"]`).click();
  const active=lang==='en'?'en':'zh',hidden=lang==='en'?'zh':'en';
  await expect(page.locator(`h1 .t-${active}`)).toHaveText('Neon Cloud');
  await expect(page.locator(`h1 .t-${active}`)).toBeVisible();await expect(page.locator(`h1 .t-${hidden}`)).toBeHidden();
  const notes=page.locator('.feature-row p');await expect(notes).toHaveCount(6);
  const phrases=['20GB','SQLSTATE 53000','5 minutes','1GB','current contract','prepaid credits'];
  for(let i=0;i<6;i++){
   await expect(notes.nth(i).locator(`.t-${active}`)).toBeVisible();await expect(notes.nth(i).locator(`.t-${hidden}`)).toBeHidden();
   if(lang==='en'){await expect(notes.nth(i).locator('.t-en')).not.toHaveText(/[\u4e00-\u9fff]/);await expect(notes.nth(i).locator('.t-en')).toContainText(phrases[i]);}
  }
  const limits=page.locator('.price-panel > .mt-5 p');
  await expect(limits.locator(`.t-${active}`)).toBeVisible();await expect(limits.locator(`.t-${hidden}`)).toBeHidden();
  if(lang==='en'){await expect(limits.locator('.t-en')).not.toHaveText(/[\u4e00-\u9fff]/);await expect(limits.locator('.t-en')).toContainText('400 waiting Capacity-Hours');}
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  await page.evaluate(()=>window.scrollTo(0,0));await expect.poll(()=>page.evaluate(()=>window.scrollY)).toBe(0);
  await page.screenshot({path:`../docs/design/previews/payment-page-neon-detail-${active}.png`,fullPage:true});
 }
});
test('Appwrite detail renders all public English and Chinese notes visibly',async({page})=>{
 await page.setViewportSize({width:390,height:900});await page.goto('/p/backend-as-a-service/appwrite-cloud/');
 for(const lang of ['zh-CN','en']){
  await page.locator(`[data-lang="${lang}"]`).click();
  const active=lang==='en'?'en':'zh',hidden=lang==='en'?'zh':'en';
  await expect(page.locator(`h1 .t-${active}`)).toHaveText('Appwrite Cloud');
  await expect(page.locator(`h1 .t-${active}`)).toBeVisible();await expect(page.locator(`h1 .t-${hidden}`)).toBeHidden();
  const notes=page.locator('.feature-row p');await expect(notes).toHaveCount(6);
  const phrases=['100 GB-hours','read-only','90 days','Pro or above','regular Free','Signup was not tested'];
  for(let i=0;i<6;i++){
   await expect(notes.nth(i).locator(`.t-${active}`)).toBeVisible();await expect(notes.nth(i).locator(`.t-${hidden}`)).toBeHidden();
   if(lang==='en'){await expect(notes.nth(i).locator('.t-en')).not.toHaveText(/[\u4e00-\u9fff]/);await expect(notes.nth(i).locator('.t-en')).toContainText(phrases[i]);}
  }
  const limits=page.locator('.price-panel > .mt-5 p');
  await expect(limits.locator(`.t-${active}`)).toBeVisible();await expect(limits.locator(`.t-${hidden}`)).toBeHidden();
  if(lang==='en'){await expect(limits.locator('.t-en')).not.toHaveText(/[\u4e00-\u9fff]/);await expect(limits.locator('.t-en')).toContainText('100 GB-hours');}
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  await page.evaluate(()=>window.scrollTo(0,0));await expect.poll(()=>page.evaluate(()=>window.scrollY)).toBe(0);
  await page.screenshot({path:`../docs/design/previews/payment-page-appwrite-detail-${active}.png`,fullPage:true});
 }
});

test('Firebase detail distinguishes free database quota from billing-required services in both languages',async({page})=>{
 await page.setViewportSize({width:390,height:900});
 await page.goto('/p/backend-as-a-service/firebase/');
 for(const lang of ['zh-CN','en']){
  await page.locator(`[data-lang="${lang}"]`).click();
  const active=lang==='en'?'en':'zh',hidden=active==='en'?'zh':'en';
  await expect(page.locator(`h1 .t-${active}`)).toHaveText('Firebase');
  const notes=page.locator('.feature-row p');await expect(notes).toHaveCount(6);
  const phrases=active==='en'?['deployed Cloud Functions require Blaze','can be delayed','idle Spark projects','require billing','production use','does not require a payment method']:['部署 Cloud Functions 均需 Blaze','执行有延迟','闲置项目','须启用计费','生产应用','不要求付款方式'];
  for(let i=0;i<phrases.length;i++){
   const note=notes.nth(i);await expect(note.locator(`.t-${active}`)).toBeVisible();
   await expect(note.locator(`.t-${hidden}`)).toBeHidden();
   await expect(note.locator(`.t-${active}`)).toContainText(phrases[i]);
  }
  const limit=page.locator(`.price-panel > .mt-5 p .t-${active}`);
  await expect(limit).toBeVisible();
  await expect(limit).toContainText('50,000');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 }
});

test('lifecycle details show separate temporary claim and paused-project recovery windows',async({page})=>{
 for(const width of [1280,390]){
  await page.setViewportSize({width,height:900});
  for(const [id,zh,en] of [['supabase-cloud','暂停后一年内可在 Studio','for up to one year after pausing'],['appwrite-cloud','创建后固定25小时认领截止','fixed claim deadline is 25 hours from creation']]){
   await page.goto(`/p/backend-as-a-service/${id}/`);
   for(const lang of ['zh-CN','en']){
    await page.locator(`[data-lang="${lang}"]`).click();const active=lang==='en'?'en':'zh';
    await expect(page.locator('.feature-row p').nth(2).locator(`.t-${active}`)).toContainText(lang==='en'?en:zh);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
   }
  }
 }
});
