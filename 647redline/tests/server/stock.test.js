// /api/stock, /api/stock-alert and /api/shipping-rates

import assert from 'node:assert/strict';
import { after, before, beforeEach, test } from 'node:test';
import { addPart, makeAddress } from '../helpers/test-data.js';
import { changeSettings } from '../helpers/test-settings.js';
import { hideServerLog, TestShop } from '../helpers/test-shop.js';

let shop;

before(async () => {
  addPart({ id: 'test-part' });
  shop = await TestShop.open();
});

after(() => shop.close());

beforeEach(async () => {
  await shop.reset();
  await shop.database.setStock('test-part', 3);
});

async function sellOne() {
  await shop.send('checkout', {
    items: [{ sku: 'test-part', quantity: 1 }],
    address: makeAddress(),
    car: '350Z',
    shippingCode: 'standard',
    shippingPrice: 20,
  });
  await shop.payFor('647-1001');
}

test('stock shows the count and keeps small sales numbers private', async () => {
  await sellOne();
  const { answer } = await shop.send('stock', {});
  assert.deepEqual(answer, { 'test-part': { inStock: 2, sold: null } });
});

test('stock shows sales once they reach your limit', async () => {
  changeSettings({ showSoldFrom: 1 });
  await sellOne();
  const { answer } = await shop.send('stock', {});
  assert.equal(answer['test-part'].sold, 1);
});

test('a broken database gives a polite error', async (t) => {
  hideServerLog(t);
  shop.supabase.isBroken = true;
  const { status, answer } = await shop.send('stock', {});

  assert.equal(status, 500);
  assert.match(answer.error, /Something went wrong on our side/);
});

test('a stock alert is saved once, even if someone asks twice', async () => {
  const wish = { email: 'Sam@example.com', sku: 'test-part' };
  await shop.send('stock-alert', wish);
  const second = await shop.send('stock-alert', wish);
  const rows = await shop.database.run('select email, sku, emailed from stock_alerts');

  assert.equal(second.status, 200);
  assert.deepEqual(rows, [{ email: 'sam@example.com', sku: 'test-part', emailed: false }]);
});

test('a stock alert for an unknown part is refused', async () => {
  const { status } = await shop.send('stock-alert', { email: 'sam@example.com', sku: 'nothing' });
  assert.equal(status, 400);
});

test('shipping prices need a real cart and address', async () => {
  const items = [{ sku: 'test-part', quantity: 1 }];
  const good = await shop.send('shipping-rates', { items, address: makeAddress() });
  const bad = await shop.send('shipping-rates', { items: [], address: makeAddress() });

  assert.equal(good.answer.rates.length, 2);
  assert.equal(bad.status, 400);
});
