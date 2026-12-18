// Run from the repository root after installing Playwright and building the site.
import console from 'node:console';
import { URL } from 'node:url';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { resolve, sep } from 'node:path';

const { chromium } = createRequire(resolve('browser-tests/package.json'))('playwright');
const browser = await chromium.launch();
const root = resolve('srtdash');
const origin = 'http://127.0.0.1:4144';
const errors = [];
try {
  for (const width of [390, 1440]) {
    const page = await browser.newPage({
      viewport: { width, height: 880 },
      reducedMotion: 'reduce',
    });
    page.setDefaultTimeout(4500);
    page.on('pageerror', (e) => {
      console.error(e.message);
      errors.push(e.message);
    });
    await page.route('**/*', (route) => {
      const url = new URL(route.request().url());
      const file = resolve(root, '.' + decodeURIComponent(url.pathname));
      if (url.origin !== origin || !file.startsWith(root + sep)) return route.abort();
      return route.fulfill({ path: file });
    });
    const go = (path) => page.goto(origin + '/' + path + '.html');
    const locate = (selector) => page.locator(selector).first();
    const click = (selector) => locate(selector).click();
    const fill = (selector, text) => locate(selector).fill(text);
    // Start outside the inbox so this also exercises a browser with no seeded storage.
    await go('button');
    const findRecord = async (term) => {
      await page.keyboard.press('Control+k');
      await fill('.flow-finder input', term);
      await page.locator('.flow-result').filter({ hasText: term }).first().click();
    };
    await findRecord('Ethereum');
    await page.waitForURL(origin + '/index.html?asset=Ethereum');
    await page.locator('tr.table-active').filter({ hasText: 'Ethereum' }).first().waitFor();
    await findRecord('Server Migration');
    const message = origin + '/email.html?message=sample1';
    await page.waitForURL(message);
    await click('[data-flow-message] button.flow-task');
    await fill('dialog.task-editor input[name=title]', 'Check the original email');
    await click('dialog.task-editor button[type=submit]');
    await click('[data-flow-message] a.flow-task');
    await click('dialog.task-editor a[href]');
    await page.waitForURL(message);
    await locate('[data-flow-message] a.flow-task').waitFor();
    await go('button');
    await findRecord('Thanks Sarah! Sure');
    const chat = origin + '/chat.html?contact=0&chat=sample2';
    await page.waitForURL(chat);
    const bubble = '[data-flow-message*="sample2"]';
    await click(bubble + ' button.flow-event');
    await click('dialog.event-editor button[type=submit]');
    await click(bubble + ' a.flow-event');
    await click('dialog.event-editor a[href]');
    await page.waitForURL(chat);
    await locate(bubble + ' a.flow-event').waitFor();

    await go('email');
    await click('#selectAll');
    assert(await locate('.email-item input').isChecked());
    await click('#selectAll');
    await click('.email-item a');

    await fill('#emailBody', '<b>local draft</b>');
    await click('#saveDraft');
    await page.waitForURL(/folder=drafts/);
    assert.equal(
      await page.evaluate(async () => {
        const records = await window.dashboardRecords('local draft');
        return JSON.stringify(records).includes('local draft');
      }),
      false,
    );
    await page.reload();
    await click('.email-item a');
    assert.equal(
      await locate('#emailBody').evaluate((el) => el.value || el.innerText),
      '<b>local draft</b>',
    );
    await click('#composeModal .modal-footer .btn-primary');
    await page.waitForURL(/folder=sent/);
    await page.reload();
    assert.match(await locate('.email-item').textContent(), /local draft/);
    assert.equal(await locate('.email-item').locator('b').count(), 0);
    console.log('Mail passed at', width);
    await go('chat');
    await fill('#main-content input[placeholder^="Search"]', 'Sarah');
    assert.equal(await page.locator('.chat-contact-item:visible').count(), 1);
    await fill('#main-content form input[type=text]', 'Saved message');
    await click('#main-content form button[type=submit]');
    await page.reload();
    assert.match(await locate('.chat-messages').textContent(), /Saved message/);
    await go('file-manager');
    await locate('.fm-upload-zone input').setInputFiles({
      name: 'local.txt',
      mimeType: 'text/plain',
      buffer: Buffer.from('test'),
    });
    await click('#fm-list-btn');
    assert.match(await locate('#fm-list-view tbody tr').textContent(), /local.txt/);
    await click('#fm-list-view a[aria-label^="Move"]');
    await click('.fm-folder-tree li:last-child a');
    assert.equal(await page.locator('#fm-list-view tbody tr:visible').count(), 1);
    await click('#fm-list-view a[aria-label^="Restore"]');
    assert.equal(await page.locator('#fm-list-view tbody tr:visible').count(), 0);
    await go('settings');
    await fill('#fullName', 'Native Profile');
    await click('#general [type=submit]');
    await go('profile');
    assert.equal(await locate('#firstName').inputValue(), 'Native');
    assert.equal(await locate('#lastName').inputValue(), 'Profile');
    await go('widgets');
    page.once('dialog', (dialog) => dialog.accept('New local task'));
    await click('.card:has(.widget-todo-item) button');
    await page.reload();
    assert.equal(await page.locator('.widget-todo-item').count(), 7);

    await page.close();
  }
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
