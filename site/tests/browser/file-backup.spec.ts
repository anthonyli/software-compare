import { expect, test } from '@playwright/test';

// Keep this read-only catalog fixture out of the local voting suite's shared bucket.
test.use({ extraHTTPHeaders: { 'CF-Connecting-IP': '203.0.113.237' } });

test('file backup exposes its original cover and recovery boundaries', async ({ page }, info) => {
  for (const [width, lang, title, boundary] of [
    [1280, 'en', 'File backup and restore', 'Default check does not read all packs'],
    [390, 'zh-CN', '文件备份与恢复', '默认 check 不读取全部数据包'],
  ] as const) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/');
    await page.locator(`[data-lang="${lang}"]`).click();
    await page.locator('#topic-system-file').click();
    const cover = page.locator('.dir-cover img[src$="/file-backup.svg"]');
    await cover.scrollIntoViewIfNeeded();
    await expect.poll(() => cover.evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth > 0)).toBe(true);
    await info.attach(`backup-cover-${width}`, { body: await cover.screenshot(), contentType: 'image/png' });

    await page.goto('/c/file-backup/');
    await expect(page.locator('h1')).toContainText(title);
    await expect(page.locator('[data-file-backup-notes]')).toContainText(lang === 'en' ? 'restore a small sample to an empty folder and open it' : '把少量样本恢复到空目录并打开');
    const notes = page.locator('[data-file-backup-notes]');
    await expect(notes).toContainText(lang === 'en' ? 'excludes user home folders by default' : '默认不备份用户主目录');
    await expect(notes).toContainText(lang === 'en' ? 'may be overwritten during rollback' : '可能在回滚时被旧版本覆盖');
    const table = page.locator(width === 1280 ? '#matrix' : '#card-list');
    for (const id of ['restic', 'kopia', 'borgbackup', 'time-machine', 'windows-file-history', 'arq-7', 'duplicati', 'deja-dup', 'pika-backup', 'vorta', 'back-in-time', 'duplicacy', 'urbackup']) {
      await expect(table.locator(`[data-product-id="${id}"]`)).toBeVisible();
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    await page.goto('/p/file-backup/urbackup/');
    await expect(page.locator('h1')).toContainText('UrBackup');
    await expect(page.locator('body')).toContainText(lang === 'en' ? 'server version 2.5.39 with important security fixes' : '服务端 2.5.39，包含重要安全修复');
    await expect(page.locator('body')).toContainText(lang === 'en' ? 'automatically encrypted at rest' : '服务器磁盘上自动加密');
    await expect(page.locator('body')).toContainText(lang === 'en' ? 'does not replace a restore drill' : '不代替恢复演练');
    await page.goto('/p/file-backup/restic/');
    await expect(page.locator('body')).toContainText(boundary);
    await expect(page.locator('body')).toContainText(lang === 'en' ? 'Exit code 3 still creates a snapshot' : '退出码 3 表示仍生成快照');
    await page.goto('/p/file-backup/time-machine/');
    await expect(page.locator('h1')).toContainText('Time Machine');
    await expect(page.locator('body')).toContainText(lang === 'en' ? 'No direct S3 destination' : '不直连 S3');
    await page.goto('/p/file-backup/windows-file-history/');
    await expect(page.locator('h1')).toContainText('Windows File History');
    await expect(page.locator('body')).toContainText(lang === 'en' ? 'neither OneDrive sync nor a system image' : '不是 OneDrive 同步或系统映像');
    await page.goto('/p/file-backup/arq-7/');
    await expect(page.locator('h1')).toContainText('Arq 7');
    await expect(page.locator('body')).toContainText(lang === 'en' ? 'keep the owning user signed in' : '文件所属用户保持登录');
    await page.goto('/p/file-backup/duplicati/');
    await expect(page.locator('h1')).toContainText('Duplicati');
    await expect(page.locator('body')).toContainText(lang === 'en' ? 'Console limits are not client limits.' : '不能把这两个监控额度当成客户端上限');
    await expect(page.locator('body')).toContainText(lang === 'en' ? 'without the original local database' : '没有原机的本地数据库');
    await page.goto('/p/file-backup/duplicacy/');
    await expect(page.locator('h1')).toContainText('Duplicacy');
    await expect(page.locator('body')).toContainText(lang === 'en' ? 'does not make new backups free in the web interface' : '不等于用 Web 界面免费创建新备份');
    await expect(page.locator('body')).toContainText(lang === 'en' ? 'Default check verifies chunk existence only' : '默认检查只确认数据块存在');
    await expect(page.locator('body')).toContainText(lang === 'en' ? 'skips chunks recorded in the local verification cache' : '跳过本地已验证缓存中的块');
    await page.goto('/p/file-backup/deja-dup/');
    await expect(page.locator('h1')).toContainText('Déjà Dup Backups');
    await expect(page.locator('body')).toContainText(lang === 'en' ? 'Older Duplicity backups use the in-app restore UI' : '旧 Duplicity 备份使用应用内恢复界面');
    await expect(page.locator('body')).toContainText(lang === 'en' ? '64 MiB subset' : '64 MiB 子集');
    await page.goto('/p/file-backup/pika-backup/');
    await expect(page.locator('h1')).toContainText('Pika Backup');
    await expect(page.locator('body')).toContainText(lang === 'en' ? 'GNOME Files does not preserve permissions' : '用 GNOME Files 复制不会保留权限');
    await page.goto('/p/file-backup/vorta/');
    await expect(page.locator('h1')).toContainText('Vorta');
    await expect(page.locator('body')).toContainText(lang === 'en' ? 'Vorta must stay running' : '应用需保持运行');
    await expect(page.locator('body')).toContainText(lang === 'en' ? 'without --verify-data' : '不带 --verify-data');
    await page.goto('/p/file-backup/back-in-time/');
    await expect(page.locator('h1')).toContainText('Back In Time');
    await expect(page.locator('body')).toContainText(lang === 'en' ? 'not block-level deduplication' : '不是块级去重');
    await expect(page.locator('body')).toContainText(lang === 'en' ? 'not at rest' : '不等于静态加密');
  }
});
