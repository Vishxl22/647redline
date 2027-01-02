// POST /api/checkout

import assert from 'node:assert/strict';
import { after, before, beforeEach, describe, test } from 'node:test';
import { addPart, COLOURS, makeAddress, makeCheckout } from '../helpers/test-data.js';
import { changeSettings } from '../helpers/test-settings.js';
import { hideServerLog, TestShop } from '../helpers/test-shop.js';

let shop;

before(async () => {
  addPart({ id: 'test-part', price: 100 });
  addPart({ id: 'test-hose', price: 30.5, optionGroups: [COLOURS] });
  addPart({ id: 'test-module', needsFitCheck: true });
  addPart({ id: 'test-off-road', offRoad: true });
  shop = await TestShop.open();
});

after(() => shop.close());

beforeEach(async () => {
  await shop.reset();

  for (const sku of ['test-part', 'test-hose--red', 'test-module', 'test-off-road']) {
    await shop.database.setStock(sku, 3);
  }
});

test('saves the order, holds the stock and opens the payment page', async () => {
  const { status, answer } = await shop.send('checkout', makeCheckout());

  assert.equal(status, 200);
  assert.match(answer.paymentAddress, /^https:\/\/checkout\.stripe\.com/);
  assert.equal(await shop.database.getStock('test-part'), 2);
  assert.equal((await shop.getOrder('647-1001')).status, 'waiting for payment');
});

test('charges the parts and the shipping in Canadian cents', async () => {
  const items = [
    { sku: 'test-part', quantity: 2 },
    { sku: 'test-hose--red', quantity: 1 },
  ];
  await shop.send('checkout', makeCheckout({ items }));

  const [page] = shop.stripe.paymentPages;
  assert.equal(page.totalCents, 20000 + 3050 + 2000);
  assert.ok(page.lines.every((line) => line.currency === 'cad'));
  assert.equal(page.orderNumber, '647-1001');
  assert.equal(page.successAddress, 'http://localhost:8788/order.html?paid=647-1001');
});

test('a price sent by the customer changes nothing', async () => {
  const items = [{ sku: 'test-part', quantity: 1, price: 1 }];
  await shop.send('checkout', makeCheckout({ items }));

  assert.equal(shop.stripe.paymentPages[0].lines[0].cents, 10000);
});

test('tax follows the setting', async () => {
  await shop.send('checkout', makeCheckout());
  changeSettings({ collectTax: true });
  await shop.send('checkout', makeCheckout());

  assert.deepEqual(
    shop.stripe.paymentPages.map((page) => page.collectsTax),
    [false, true],
  );
});

test('an order that needs a fit check waits for a photo', async () => {
  await shop.send('checkout', makeCheckout({ items: [{ sku: 'test-module', quantity: 1 }] }));
  assert.equal((await shop.getOrder('647-1001')).fit_check, 'waiting for photo');
});

describe('refuses', () => {
  const badOrders = {
    'a changed shipping price': { shippingPrice: 1 },
    'an unknown shipping choice': { shippingCode: 'free' },
    'a missing car': { car: '' },
    'a bad address': { address: makeAddress({ postalCode: '90210' }) },
    'more parts than we have': { items: [{ sku: 'test-part', quantity: 4 }] },
  };

  for (const [name, changes] of Object.entries(badOrders)) {
    test(name, async () => {
      const { status, answer } = await shop.send('checkout', makeCheckout(changes));

      assert.equal(status, 400);
      assert.ok(answer.error);
      assert.equal(await shop.database.getStock('test-part'), 3);
      assert.equal(shop.stripe.paymentPages.length, 0);
    });
  }
});

test('puts the stock back when Stripe does not work', async (t) => {
  hideServerLog(t);
  shop.stripe.isBroken = true;
  const { status } = await shop.send('checkout', makeCheckout());

  assert.equal(status, 500);
  assert.equal(await shop.database.getStock('test-part'), 3);
  assert.equal((await shop.getOrder('647-1001')).status, 'cancelled');
});

describe('off-road parts', () => {
  const order = makeCheckout({ items: [{ sku: 'test-off-road', quantity: 1 }] });
  const offRoadParts = {
    show: true,
    agreementVersion: 'v1',
    agreementText: 'Off-road only.',
    notOnRoadText: 'Not on roads.',
  };

  test('cannot be bought while they are hidden', async () => {
    const { status } = await shop.send('checkout', order);
    assert.equal(status, 400);
  });

  test('need both boxes ticked', async () => {
    changeSettings({ offRoadParts });
    const { status } = await shop.send('checkout', { ...order, agreedOffRoad: true });
    assert.equal(status, 400);
  });

  test('save the exact words the customer agreed to', async () => {
    changeSettings({ offRoadParts });
    await shop.send('checkout', { ...order, agreedOffRoad: true, agreedNotOnRoad: true });

    const saved = await shop.getOrder('647-1001');
    assert.equal(saved.agreement_version, 'v1');
    assert.equal(saved.agreement_text, 'Off-road only. Not on roads.');
  });
});
