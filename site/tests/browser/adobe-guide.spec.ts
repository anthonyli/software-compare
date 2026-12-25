// SPDX-License-Identifier: Apache-2.0
import {test, expect} from '@playwright/test';
const path = '/guides/adobe-workflow-alternatives/';
test('Adobe workflow choices and format checks are navigable on mobile and desktop without JavaScript', async ({browser, baseURL}) => {
 for(const width of [390,1280]){
  const context = await browser.newContext({baseURL,viewport:{width,height:900},javaScriptEnabled:false});
  try {
   const page = await context.newPage();
   await page.goto('/free-alternatives/');
   await page.locator('[data-adobe-guide-hub]').getByRole('link',{name:'Adobe 替代怎么选？从 8 个工作流开始'}).click();
   await expect(page).toHaveURL(new RegExp(path+'$'));
   await expect(page.locator('[data-adobe-workflow]')).toHaveCount(8);
   await expect(page.locator('#photoshop')).toContainText('PSD 副本');
   await expect(page.locator('#acrobat')).toContainText('证书签名');
   await page.locator('a[data-lang="en"]').click();
   await expect(page).toHaveURL(new RegExp('/en'+path+'$'));
   await expect(page.locator('html')).toHaveAttribute('lang','en');
   await expect(page.locator('#audition')).toContainText('AUP3');
   await page.locator('a[href="#indesign"]').click();
   await expect(page).toHaveURL(/#indesign$/);
   await expect(page.locator('#indesign [data-adobe-product]')).toHaveAttribute('href','/p/desktop-publishing/scribus/');
   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
   await page.locator('#indesign [data-adobe-category]').click();
   await expect(page).toHaveURL(/\/c\/desktop-publishing\/$/);
  }finally{await context.close()}
 }
});

test('Photoshop contextual links jump to the exact section in both languages without JavaScript', async ({browser, baseURL}) => {
 for(const width of [390,1280]){
  const context = await browser.newContext({baseURL,viewport:{width,height:900},javaScriptEnabled:false});
  try {
   const page = await context.newPage();
   for(const from of ['/c/image-editors/','/p/image-editors/adobe-photoshop/']){
    for(const [lang,label,target] of [
     ['zh-CN','换掉 Photoshop 前，先用 PSD 副本验证迁移',path+'#photoshop'],
     ['en','Before switching from Photoshop: test a PSD copy','/en'+path+'#photoshop']
    ]){
     await page.goto(from);
     const link = page.locator('[data-contextual-guide="adobe-photoshop"]').getByRole('link',{name:label});
     await expect(link).toHaveAttribute('href',target);
     await expect(link).toHaveAttribute('hreflang',lang);
     expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
     await link.click();
     await expect(page).toHaveURL(new RegExp(target+'$'));
     await expect(page.locator('html')).toHaveAttribute('lang',lang);
     const section=page.locator('#photoshop');
     await expect(section).toHaveCount(1);
     await expect(section).toContainText(lang==='en'?'PSD copy':'PSD 副本');
     await expect(section.locator('h2')).toBeInViewport();
     expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
    }
   }
   await page.goto('/p/image-editors/gimp/');
   await expect(page.locator('[data-contextual-guide]')).toHaveCount(0);
  }finally{await context.close()}
 }
});
