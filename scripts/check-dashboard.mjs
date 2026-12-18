// Run from the repository root with node scripts/check-dashboard.mjs after
// installing browser-tests dependencies and Chromium. No remote requests.
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { readFile } from 'node:fs/promises';
import { resolve, sep } from 'node:path';

const { chromium } = createRequire(new URL('../browser-tests/package.json', import.meta.url))('playwright');
const root = resolve('srtdash');
const host = 'http://dashboard.test/';
const browser = await chromium.launch();
const errors = [];
try {
  for (const width of [320, 390, 1440]) {
    const page = await browser.newPage({
      viewport: { width, height: 900 },
      reducedMotion: 'reduce',
      serviceWorkers: 'block'
    });
    page.setDefaultTimeout(5500);
    page.on('pageerror', (error) => errors.push(error.message));
    await page.route('**/*', (route) => {
      const url = new URL(route.request().url());
      const path = resolve(root, '.' + decodeURIComponent(url.pathname));
      if (url.origin !== new URL(host).origin || !path.startsWith(root + sep)) return route.abort();
      return route.fulfill({ path });
    });
    await page.goto(host + 'index.html');
    const bell = page.getByRole('button', { name: 'Notifications, 3 unread' });
    await bell.click();
    const mark = page.getByRole('button', { name: 'Mark all read' });
    const bounds = await mark.boundingBox();
    assert.ok(bounds && bounds.x >= 0 && bounds.x + bounds.width <= width);
    await mark.click();
    await page.reload();
    await page.getByRole('button', { name: 'Notifications, 0 unread' }).click();
    await page.getByRole('button', { name: 'Mark all unread' }).click();
    await page.locator('[data-notice=prices]').click();
    await page.getByRole('button', { name: 'Notifications, 2 unread' }).waitFor();
    await checkDashboard(page);
    assert.ok(
      await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1),
      'Page overflow at ' + width
    );
    if (width !== 390) await checkOffline(page);
    await page.goto(host + 'index.html?lang=ar');
    assert.equal(await page.locator('html').getAttribute('dir'), 'rtl');
    await page.locator('#history-filter').selectOption('Completed');
    assert.equal(await page.locator('.trad-history tr:not([hidden]) [data-status="Pending"]').count(), 0);
    assert.equal(await page.locator('.trad-history tr:not([hidden]) [data-status="Completed"]').count(), 2);
    await page.locator('.legacy-trigger').click();
    await page.locator('#legacy-prefs label:has(input[value="dark"])').click();
    await page.locator('#legacy-prefs label:has(input[value="es"])').click();
    await page.goto(host + 'file-manager.html');
    assert.equal(await page.locator('html').getAttribute('data-bs-theme'), 'dark');
    assert.equal(await page.locator('html').getAttribute('lang'), 'es');
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
    await page.close();
    console.log('Dashboard interactions verified at ' + width);
  }
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}

async function checkDashboard(page) {
  await page.waitForURL(/index.html#market$/);
  await page.locator('#market-filter').selectOption('down');
  await page.locator('#overview-period').selectOption('7');
  await page.locator('#history-filter').selectOption('Pending');
  await page.locator('#market-asset').selectOption('ETH');
  await page.reload();
  assert.equal(await page.locator('#market-filter').inputValue(), 'down');
  assert.equal(await page.locator('#overview-period').inputValue(), '7');
  assert.equal(await page.locator('#history-filter').inputValue(), 'Pending');
  assert.equal(await page.locator('#market-asset').inputValue(), 'ETH');
  const download = page.waitForEvent('download');
  await page.locator('#export-market').click();
  const csv = await readFile(await (await download).path(), 'utf8');
  assert.equal(csv, 'Coin,Trend,Price (USD)\r\nLiteCoin,down,72.50');
  await page.evaluate(() => {
    localStorage.setItem('srtdash.market.v1', JSON.stringify({ period: 14, trend: 'up' }));
    localStorage.setItem('srtdash-desk-appearance-v1', JSON.stringify({ accent: '#8b2366' }));
    window.dispatchEvent(new PageTransitionEvent('pageshow', { persisted: true }));
  });
  assert.equal(await page.locator('html').getAttribute('data-native-accent'), '#8b2366');
  assert.equal(await page.locator('#market-count').textContent(), '3 of 4');
  assert.equal(await page.locator('#overview-period').inputValue(), '14');
  assert.equal(await page.evaluate(() => window.Chart.getChart('overview-chart').data.labels.length), 14);
  const input = page.getByRole('searchbox', { name: 'Search pages' });
  await input.fill('Ecommerce dashboard');
  await input.press('Enter');
  await page.waitForURL(/index2.html$/);
  await page.getByRole('button', { name: 'Notifications, 2 unread' }).waitFor();
  assert.ok((await page.locator('a[href="index.html?tool=customize"]').count()) >= 1);
  await page.getByLabel('Orders period').selectOption('3');
  assert.equal(await page.evaluate(() => window.Chart.getChart('coin_sales6').data.labels.length), 3);
  await page.locator('#store-period').selectOption('13');
  assert.equal(await page.evaluate(() => window.Chart.getChart('store-visitors').data.labels.length), 13);
  await page.locator('#order-status').selectOption('Pending');
  assert.equal(await page.locator('#store-orders tr:visible').count(), 3);
  const edit = page.getByRole('button', { name: 'Edit order S-1701' });
  await edit.click();
  await page.getByRole('button', { name: 'Cancel' }).click();
  await edit.click();
  await page.locator('#update-status').selectOption('Shipped');
  await page.getByRole('button', { name: 'Save', exact: true }).click();
  assert.equal(await page.locator('#store-orders tr:visible').count(), 2);
  await page.reload();
  assert.equal(await page.locator('#store-orders tr').first().locator('td').nth(2).textContent(), 'Shipped');
  await page.locator('#sold-period').selectOption('week');
  assert.equal(await page.locator('#product-sales tr').first().locator('td').nth(2).textContent(), '3');
  await page.getByLabel('Find team members').fill('Manager');
  assert.equal(await page.locator('.member-box .s-member:visible').count(), 1);
  await page.getByLabel('Find team members').fill('No User');
  await page.locator('#empty-team').waitFor({ state: 'visible' });
}

async function checkOffline(page) {
  for (const [file, selector, count] of [
    ['linechart', '[id^="amlinechart"] canvas', 5],
    ['barchart', '[id^="ambarchart"] canvas', 6],
    ['piechart', '[id^="ampiechart"] canvas, [id^="highpiechart"] canvas', 6],
    ['index3', '#user-statistics canvas, #salesanalytic canvas, #socialads canvas', 3],
    ['index3-horizontalmenu', '#user-statistics canvas, #salesanalytic canvas, #socialads canvas', 3]
  ]) {
    await page.goto(host + file + '.html');
    assert.equal(await page.locator(selector).count(), count, file);
    assert.ok(
      await page
        .locator(selector)
        .evaluateAll((els) =>
          els.every((el) => window.Chart.getChart(el).data.datasets[0].data.some(Number.isFinite))
        ),
      file
    );
  }
  await page.goto(host + 'datatable.html');
  await page.getByRole('searchbox', { name: 'Search this table' }).first().fill('Airi Satou');
  assert.equal(await page.locator('#dataTable tbody tr').count(), 1);
  await page.locator('#dataTable th button').first().click();
  assert.equal(await page.locator('#dataTable th').first().getAttribute('aria-sort'), 'ascending');
  await page.goto(host + 'email.html?compose=1');
  await page.locator('#composeModal.show').waitFor();
  await page.goto(host + 'index.html');
  assert.equal(await page.locator('[data-widget-title]').count(), 5);
  if (page.viewportSize().width < 1365) await page.locator('.nav-btn').click();
  await page.locator('#menu [aria-controls="market-tools-menu"]').click();
  await page.locator('#market-tools-menu a[href="index.html?tool=templates"]').click();
  await page.waitForURL(/index\.html\?tool=templates$/);
  assert.equal(await page.locator('#market-tools-menu [aria-current=page]').count(), 1);
  await page.goto(host + 'calendar.html');
  await page.locator('[data-bs-target="#addEventModal"]').click();
  await page.locator('#eventTitle').fill('Review launch');
  await page.locator('#addEventModal .btn-primary').click();
  const event = page.locator('#calendar button').filter({ hasText: 'Review launch' });
  await event.click();
  await page.locator('#viewEventDelete').click();
  assert.equal(await event.count(), 0);
}
