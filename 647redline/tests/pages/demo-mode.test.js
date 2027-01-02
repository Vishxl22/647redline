// Demo mode must work with no server at all, and must never pretend to sell anything.

import assert from 'node:assert/strict';
import { beforeEach, test } from 'node:test';
import { getStock } from '../../public/js/api.js';
import { getVersions, getVisibleProducts } from '../../public/js/shop-rules.js';
import { fillDelivery, openCart } from '../helpers/shopping.js';
import { FakeInternet } from '../helpers/fake-internet.js';
import { openPage } from '../helpers/test-page.js';
import { changeSettings, resetSettings } from '../helpers/test-settings.js';

new FakeInternet([]).start(); // nobody answers, so any request would fail the test

beforeEach(() => {
  resetSettings();
  changeSettings({ demoMode: true, demoAccounts: true });
});

test('every version has sample stock', async () => {
  const stock = await getStock();

  for (const version of getVisibleProducts().flatMap(getVersions)) {
    assert.ok(stock[version.sku], `${version.sku} has no sample stock`);
  }
});

test('the header says that this is a draft', async () => {
  const page = await openPage('index.html');
  assert.match(page.text('.demo-note'), /Nothing can be bought yet/);
});

test('checkout stops before payment', async () => {
  const stock = await getStock();
  const sku = Object.keys(stock).find((name) => stock[name].inStock > 0);
  const page = await openCart([{ sku, quantity: 1 }]);
  await fillDelivery(page);

  page.click('#pay-button');
  await page.waitForText('#pay-message', 'Demo:');
});

test('the sample order opens', async () => {
  const page = await openPage('order.html');
  page.type('#order-number', '647-1001');
  page.type('#order-email', 'sam@example.com');
  page.click('#find-button');
  await page.waitForText('#order-result', 'Order 647-1001');
});
