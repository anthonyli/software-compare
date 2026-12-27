import {test,expect} from '@playwright/test';
const ids=['livekit-agents','pipecat','ten-framework','ultravox-realtime'];
for(const [width,scope] of [[1280,'#matrix'],[390,'#card-list']] as const)for(const lang of ['zh-CN','en'])test(`Realtime voice agents ${width} ${lang}`,async({page})=>{
 await page.route('**/api/votes?*',r=>r.fulfill({json:{votes:[]}}));await page.setViewportSize({width,height:900});await page.goto('/c/realtime-voice-agents/');
 await page.locator(`[data-lang="${lang}"]`).click();await expect(page.locator('[data-realtime-voice-agents-notes]')).toContainText(lang==='zh-CN'?'打断与轮次检测的参数不等于端到端延迟':'Interruption and turn-detection thresholds are not end-to-end latency');
 for(const id of ids){const row=page.locator(`${scope} [data-product-id="${id}"]`);await expect(row).toBeVisible();await expect(row.locator(`[data-product-logo="${id==='pipecat'?'verified':'placeholder'}"]`).first()).toBeVisible()}
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 for(const [id,zh,en] of [['livekit-agents','推理额度仅 US$2.50','Inference credit is only US$2.50'],['pipecat','未核实持续免费托管时长','recurring free hosting time is unverified'],['ten-framework','不得在最终用户设备部署','no deployment on end-user devices'],['ultravox-realtime','不承诺每月重置','no promise of monthly reset']]){await page.goto(`/p/realtime-voice-agents/${id}/`);await expect(page.locator('main')).toContainText(lang==='zh-CN'?zh:en);await expect(page.locator(`.detail-hero [data-product-logo="${id==='pipecat'?'verified':'placeholder'}"]`)).toBeVisible();expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true)}
});
