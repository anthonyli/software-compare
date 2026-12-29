import {test,expect} from '@playwright/test';
const ids=['gnu-bash','zsh','fish-shell','powershell','nushell','elvish'];
for(const [width,scope] of [[1280,'#matrix'],[390,'#card-list']] as const)for(const lang of ['zh-CN','en'])test(`shell interpreters ${width} ${lang}`,async({page})=>{
 await page.route('**/api/votes?*',r=>r.fulfill({json:{votes:[]}}));await page.setViewportSize({width,height:900});await page.goto('/c/shell-interpreters/');
 await page.locator(`[data-lang="${lang}"]`).click();
 await expect(page.locator('[data-shell-interpreters-notes]')).toContainText(lang==='zh-CN'?'Shell 和受限模式均不能替代操作系统隔离':'A shell or restricted mode is not a substitute for OS-level isolation');
 for(const id of ids){const row=page.locator(`${scope} [data-product-id="${id}"]`);await expect(row).toBeVisible();await expect(row.locator(`[data-product-logo="${['gnu-bash','zsh','fish-shell','elvish'].includes(id)?'verified':'placeholder'}"]`).first()).toBeVisible()}
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 for(const [id,zh,en] of [['gnu-bash','补丁级别','not a separate full source release'],['zsh','sh/ksh 模拟不保证完整兼容','sh/ksh emulation does not guarantee full compatibility'],['fish-shell','WSL/Cygwin/MSYS2','WSL/Cygwin/MSYS2'],['powershell','POWERSHELL_TELEMETRY_OPTOUT=1','POWERSHELL_TELEMETRY_OPTOUT=1'],['nushell','HTTP 传输无认证','HTTP transport has no authentication'],['elvish','HEAD 开发构建','HEAD development builds']]){await page.goto(`/p/shell-interpreters/${id}/`);await expect(page.locator('main')).toContainText(lang==='zh-CN'?zh:en);await expect(page.locator(`.detail-hero [data-product-logo="${['gnu-bash','zsh','fish-shell','elvish'].includes(id)?'verified':'placeholder'}"]`)).toBeVisible();expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true)}
});
