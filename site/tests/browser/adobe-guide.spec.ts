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
