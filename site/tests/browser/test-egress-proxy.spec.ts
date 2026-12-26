import {test,expect} from '@playwright/test';

test('browser and API fixtures retain loopback while blocking unmocked external HTTP(S)',async({page,request})=>{
  await page.goto('/');
  await expect(page.locator('body')).toBeVisible();
  expect((await request.get('/')).status()).toBe(200);
  for(const scheme of ['http','https']) expect((await request.get(scheme+'://network-must-not-be-contacted.invalid/asset')).status()).toBe(403);
  const [scriptResponse]=await Promise.all([
    page.waitForResponse(r=>r.url()==='http://network-must-not-be-contacted.invalid/fake-ad.js'),
    page.setContent('<main>Local fixture</main><script async src="http://network-must-not-be-contacted.invalid/fake-ad.js"></script>'),
  ]);
  expect(scriptResponse.status()).toBe(403);
  await expect(page.locator('main')).toHaveText('Local fixture');
  // .invalid is reserved for testing; these requests must be handled locally.
  const denied=await page.goto('http://network-must-not-be-contacted.invalid/asset');
  expect(denied?.status()).toBe(403);
  await expect(page.locator('body')).toHaveText('External network blocked by local browser test proxy.');
  await expect(page.goto('https://network-must-not-be-contacted.invalid/')).rejects.toThrow(/ERR_TUNNEL_CONNECTION_FAILED/);
});

test('explicit official-link mocks still work through browser context routing',async({page,context})=>{
  await context.route('https://mocked-official-link.invalid/**',route=>route.fulfill({status:200,contentType:'text/html',body:'<title>Local mocked destination</title><main>Mocked destination</main>'}));
  await page.goto('/');
  await page.evaluate(()=>{
    const a=document.createElement('a');a.href='https://mocked-official-link.invalid/';a.target='_blank';a.textContent='Local mock link';document.body.append(a);
  });
  const popup=page.waitForEvent('popup');
  await page.getByText('Local mock link',{exact:true}).click();
  const target=await popup;
  await expect(target.locator('main')).toHaveText('Mocked destination');
});
