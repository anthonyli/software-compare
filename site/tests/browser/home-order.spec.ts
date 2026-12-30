import {test,expect} from '@playwright/test';
import nav from '../../src/category-navigation.json' with { type: 'json' };
test('homepage keeps media first and presents a manageable topic at a time',async({page})=>{
 await page.goto('/');
 const groups=page.locator('#categories > [data-category-group]');
 expect(await groups.evaluateAll(nodes=>nodes.map(n=>n.id))).toEqual(nav.map(g=>'group-'+g.id));
 await expect(page.locator('#categories .group-jump a').first()).toHaveAttribute('href','#group-media');
 const cards=page.locator('#categories a.dir-card');
 expect(await cards.evaluateAll(nodes=>nodes.map(n=>n.getAttribute('href')).sort())).toEqual(nav.flatMap(g=>g.sections.flatMap(s=>s.slugs.map(slug=>'/c/'+slug+'/'))).sort());
 for(const g of nav){
   await expect(page.locator('#group-'+g.id+' .dir-card:visible')).toHaveCount(g.sections[0].slugs.length);
 }
 await page.locator('#topic-dev-cli').click();
 await expect(page.locator('#group-dev .dir-card:visible')).toHaveCount(nav.find(g=>g.id==='dev')!.sections.find(s=>s.id==='cli')!.slugs.length);
 await expect(page.locator('#topic-dev-cli')).toHaveAttribute('aria-current','true');
 await expect(page.locator('#group-dev a[href="/c/cli-frameworks/"]')).toBeVisible();
 await page.locator('#topic-dev-all').click();
 await expect(page.locator('#group-dev .dir-card:visible')).toHaveCount(nav.find(g=>g.id==='dev')!.sections.flatMap(s=>s.slugs).length);
});
test('topic deep links, legacy anchor and mobile discovery work without losing categories',async({page})=>{
 await page.setViewportSize({width:390,height:850});
 await page.goto('/#topic-data-dbtools');
 await expect(page.locator('#group-data a[href="/c/database-clients/"]')).toBeVisible();
 await expect(page.locator('#group-data a[href="/c/cloud-sql-databases/"]')).toBeHidden();
 await page.goto('/#group-files');
 await expect(page.locator('#group-system a[href="/c/file-backup/"]')).toBeVisible();
 await expect(page.locator('#group-system a[href="/c/batch-file-renamers/"]')).toBeVisible();
 await page.locator('#topic-system-organize').click();
 await expect(page.locator('#group-system a[href="/c/batch-file-renamers/"]')).toBeVisible();
 await expect(page.locator('#group-system a[href="/c/file-backup/"]')).toBeHidden();
 await page.locator('[data-lang="en"]').click();
 await expect(page.locator('#topic-system-organize')).toContainText('File organization & downloads');
 await expect(page.locator('#topic-system-file')).toContainText('File sync, storage & backup');
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});
