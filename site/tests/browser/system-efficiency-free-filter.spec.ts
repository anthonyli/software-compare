import {test,expect} from '@playwright/test';

const cases = [
  {slug:'mac-window-layouts',free:['rectangle','amethyst','loop','aerospace','yabai'],excluded:['magnet','moom']},
  {slug:'mac-display-controls',free:['monitorcontrol'],excluded:['betterdisplay','lunar','brightintosh']},
  {slug:'mac-keep-awake',free:['keepingyouawake','amphetamine'],excluded:['lungo']},
  {slug:'hardware-system-monitors',free:['libre-hardware-monitor','btop','glances-monitor','mission-center','mac-stats'],excluded:['hwinfo','hwmonitor','istat-menus','system-stats-cloud']},
  {slug:'menu-bar-calendars',free:['itsycal','meetingbar'],excluded:['top-calendar','dato','calendar-366']},
  {slug:'input-source-switchers',free:['input-source-pro','lockime'],excluded:[]},
];

test('verified fully free system efficiency products are not omitted from the free filter',async({page})=>{
  await page.route('**/api/votes?*',r=>r.fulfill({json:{votes:[]}}));
  for(const [width,scope] of [[1280,'#matrix'],[390,'#card-list']] as const){
    await page.setViewportSize({width,height:900});
    for(const c of width===1280?cases:cases.filter(c=>['mac-window-layouts','hardware-system-monitors','input-source-switchers'].includes(c.slug))){
      await page.goto('/c/'+c.slug+'/');
      const items=page.locator(scope+' [data-product-id]');
      for(const id of c.free)await expect(items.filter({has:page.locator('a[href="/p/'+c.slug+'/'+id+'/"]')})).toHaveAttribute('data-free','1');
      if(width===390)await page.locator('[data-drawer-open]').click();
      await page.locator('label.filter-chip').filter({has:page.locator('input[name="free"]')}).click();
      if(width===390)await page.keyboard.press('Escape');
      for(const id of c.free){
        await expect(page.locator(scope+' [data-product-id="'+id+'"]')).toBeVisible();
      }
      for(const id of c.excluded)await expect(page.locator(scope+' [data-product-id="'+id+'"]')).toBeHidden();
    }
  }
});

test('fully free filters on CLI, TUI and terminal categories show all verified free libraries and applications',async({page})=>{
  await page.route('**/api/votes?*',r=>r.fulfill({json:{votes:[]}}));
  const terminalCases=[
    {slug:'cli-frameworks',count:21,excluded:[]},
    {slug:'tui-frameworks',count:12,excluded:[]},
    {slug:'terminal-emulators',count:10,excluded:['warp-terminal','macos-terminal']},
  ];
  for(const [width,scope] of [[1280,'#matrix'],[390,'#card-list']] as const){
    await page.setViewportSize({width,height:900});
    for(const c of terminalCases){
      await page.goto('/c/'+c.slug+'/');
      await expect(page.locator(scope+' [data-product-id][data-free="1"]')).toHaveCount(c.count);
      if(width===390)await page.locator('[data-drawer-open]').click();
      await page.locator('label.filter-chip').filter({has:page.locator('input[name="free"]')}).click();
      if(width===390)await page.keyboard.press('Escape');
      await expect(page.locator(scope+' [data-product-id]:visible')).toHaveCount(c.count);
      for(const id of c.excluded)await expect(page.locator(scope+' [data-product-id="'+id+'"]')).toBeHidden();
    }
  }
});
