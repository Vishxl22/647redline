// Cart page

import assert from 'node:assert/strict';
import { after, before, beforeEach, describe, test } from 'node:test';
import { addPart, TEST_CAR } from '../helpers/test-data.js';
import { fillDelivery, openCart } from '../helpers/shopping.js';
import { openPage } from '../helpers/test-page.js';
import { changeSettings } from '../helpers/test-settings.js';
import { TestShop } from '../helpers/test-shop.js';

let shop;

before(async () => {
  addPart({ id: 'test-part', price: 100 });
  addPart({ id: 'test-off-road', price: 50, offRoad: true });
  shop = await TestShop.open();
});

after(() => shop.close());

beforeEach(async () => {
  await shop.reset();
  await shop.database.setStock('test-part', 3);
  await shop.database.setStock('test-off-road', 3);
});

test('an empty cart says so', async () => {
  const page = await openPage('cart.html', { keepStorage: false });
  await page.waitForText('#cart-page', 'Your cart is empty');
});

test('changing the quantity changes the total', async () => {
  const page = await openCart([{ sku: 'test-part', quantity: 1 }]);
  page.type('[data-sku="test-part"]', 2);
  assert.equal(page.text('#subtotal'), '$200 CAD');
  assert.equal(page.text('#cart-count'), '2');
});

test('the quantity cannot go over the stock', async () => {
  const page = await openCart([{ sku: 'test-part', quantity: 1 }]);
  page.type('[data-sku="test-part"]', 50);
  assert.equal(page.text('#subtotal'), '$300 CAD');
});

test('Remove empties the cart', async () => {
  const page = await openCart([{ sku: 'test-part', quantity: 1 }]);
  page.click('[data-remove="test-part"]');
  assert.match(page.text('#cart-page'), /Your cart is empty/);
});

test('warns when a part sold out while it was in the cart', async () => {
  await shop.database.setStock('test-part', 0);
  const page = await openCart([{ sku: 'test-part', quantity: 1 }]);
  assert.match(page.text('#cart-lines'), /Only 0 in stock/);
});

test('warns when a part does not fit the chosen car', async () => {
  const wrongCar = { ...TEST_CAR, model: '370Z' };
  const page = await openCart([{ sku: 'test-part', quantity: 1 }], wrongCar);
  assert.match(page.text('#cart-lines'), /Does not fit your 2005 370Z/);
});

describe('paying', () => {
  test('goes to Stripe with the chosen shipping', async () => {
    const page = await openCart([{ sku: 'test-part', quantity: 1 }], TEST_CAR);
    assert.equal(page.find('#car').value, '2005 350Z (VQ35DE)');

    await fillDelivery(page);
    page.click('input[value="express"]');
    assert.equal(page.text('#total'), '$135 CAD');

    page.click('#pay-button');
    await page.waitFor(() => page.address.startsWith('https://checkout.stripe.com'), 'Stripe');
    assert.equal(shop.stripe.paymentPages[0].totalCents, 13500);
  });

  test('a missing box stops the form', async () => {
    const page = await openCart([{ sku: 'test-part', quantity: 1 }]);
    page.click('#rates-button');
    assert.equal(page.isShown('#pay-form'), false);
    assert.equal(page.find('#full-name').checkValidity(), false);
  });

  test('changing the address hides the old shipping price', async () => {
    const page = await openCart([{ sku: 'test-part', quantity: 1 }], TEST_CAR);
    await fillDelivery(page);
    page.type('#city', 'Ottawa');
    assert.equal(page.isShown('#pay-form'), false);
  });

  test('shows the problem when someone else bought the last one', async () => {
    const page = await openCart([{ sku: 'test-part', quantity: 1 }], TEST_CAR);
    await fillDelivery(page);
    await shop.database.setStock('test-part', 0);

    page.click('#pay-button');
    await page.waitForText('#pay-message', 'Someone just bought the last one');
    await page.waitFor(() => !page.find('#pay-button').disabled, 'the button to work again');
  });

  test('off-road parts need both boxes', async () => {
    changeSettings({ offRoadParts: { show: true, agreementText: 'A', notOnRoadText: 'B' } });
    const page = await openCart([{ sku: 'test-off-road', quantity: 1 }], TEST_CAR);
    await fillDelivery(page);

    page.click('#pay-button');
    assert.equal(page.find('#pay-form').checkValidity(), false);
    assert.equal(shop.stripe.paymentPages.length, 0);

    page.click('#agree-off-road');
    page.click('#agree-not-on-road');
    page.click('#pay-button');
    await page.waitFor(() => page.address.startsWith('https://checkout.stripe.com'), 'Stripe');
  });
});
