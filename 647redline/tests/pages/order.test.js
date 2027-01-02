// Order page: look up an order, send a fit photo and leave a review

import assert from 'node:assert/strict';
import { after, before, beforeEach, test } from 'node:test';
import { addPart, makeCheckout } from '../helpers/test-data.js';
import { openPage } from '../helpers/test-page.js';
import { TestShop } from '../helpers/test-shop.js';

const ORDER = '647-1001';
let shop;

before(async () => {
  addPart({ id: 'test-module', name: 'Test module', needsFitCheck: true });
  shop = await TestShop.open();
});

after(() => shop.close());

beforeEach(async () => {
  await shop.reset();
  await shop.database.setStock('test-module', 3);
  await shop.send('checkout', makeCheckout({ items: [{ sku: 'test-module', quantity: 1 }] }));
  await shop.payFor(ORDER);
});

async function findOrder(email = 'sam@example.com') {
  const page = await openPage('order.html');
  page.type('#order-number', ORDER);
  page.type('#order-email', email);
  page.click('#find-button');
  return page;
}

test('coming back from Stripe says thanks and empties the cart', async () => {
  await openPage('404.html');
  localStorage.setItem('redline-cart', '[{"sku":"test-module","quantity":1}]');
  const page = await openPage(`order.html?paid=${ORDER}`);

  assert.equal(page.text('#order-title'), 'Thanks for your order');
  assert.equal(page.find('#order-number').value, ORDER);
  assert.equal(page.text('#cart-count'), '0');
});

test('shows the status and the parts', async () => {
  const page = await findOrder();
  await page.waitForText('#order-result', 'Status: paid');
  assert.match(page.text('#order-result'), /1 x Test module/);
  assert.equal(page.isShown('#review-form'), false);
});

test('the wrong email shows an error and no order', async () => {
  const page = await findOrder('other@example.com');
  await page.waitForText('#order-message', 'could not find that order');
  assert.equal(page.text('#order-result'), '');
});

test('sends the fit photo', async () => {
  const page = await findOrder();
  await page.waitUntilShown('#fit-form');
  page.addPhoto('#fit-photo');
  page.click('#fit-button');

  await page.waitForText('#fit-message', 'Got it');
  assert.equal((await shop.getOrder(ORDER)).fit_check, 'photo received');
});

test('a shipped order has tracking and a review form', async () => {
  await shop.database.run(
    `update orders set status = 'shipped', tracking_link = 'https://track.example.com/1'`,
  );
  const page = await findOrder();
  await page.waitUntilShown('#review-form');
  assert.ok(page.isShown('a[href="https://track.example.com/1"]'));

  page.choose('#review-stars', 4);
  page.type('#review-name', 'Sam');
  page.type('#review-comment', 'Good part.');
  page.click('#review-button');
  await page.waitForText('#review-message', 'Thanks');

  const [review] = await shop.database.run('select * from reviews');
  assert.equal(review.stars, 4);
  assert.equal(review.approved, false);
});

test('a tracking link that is not https is left out', async () => {
  await shop.database.run(
    `update orders set status = 'shipped', tracking_link = 'javascript:alert(1)'`,
  );
  const page = await findOrder();
  await page.waitUntilShown('#review-form');
  assert.doesNotMatch(page.text('#order-result'), /Track the package/);
});
