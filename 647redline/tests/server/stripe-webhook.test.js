// POST /api/stripe-webhook: what happens after a customer pays, or does not.

import assert from 'node:assert/strict';
import { after, before, beforeEach, test } from 'node:test';
import { addPart, makeCheckout } from '../helpers/test-data.js';
import { hideServerLog, TestShop } from '../helpers/test-shop.js';

const ORDER = '647-1001';
let shop;

before(async () => {
  addPart({ id: 'test-part', price: 100 });
  shop = await TestShop.open();
});

after(() => shop.close());

beforeEach(async () => {
  await shop.reset();
  await shop.database.setStock('test-part', 3);
  await shop.send('checkout', makeCheckout());
});

test('marks the order as paid and saves the total and the Stripe fee', async () => {
  await shop.payFor(ORDER);
  const order = await shop.getOrder(ORDER);

  assert.equal(order.status, 'paid');
  assert.equal(Number(order.total_paid), 120);
  assert.equal(Number(order.stripe_fee), 5.38);
});

test('emails the customer and the shop', async () => {
  await shop.payFor(ORDER);
  const [customer, owner] = shop.resend.emails;

  assert.deepEqual(customer.to, ['sam@example.com']);
  assert.match(customer.text, /647-1001/);
  assert.match(owner.subject, /New order 647-1001/);
});

test('the same message twice sends the emails once', async () => {
  await shop.payFor(ORDER);
  await shop.payFor(ORDER);
  assert.equal(shop.resend.emails.length, 2);
});

test('a failed email does not stop the order', async (t) => {
  hideServerLog(t);
  shop.resend.isBroken = true;
  const { status } = await shop.payFor(ORDER);

  assert.equal(status, 200);
  assert.equal((await shop.getOrder(ORDER)).status, 'paid');
});

test('a payment page that ran out puts the parts back', async () => {
  const session = { metadata: { order_number: ORDER } };
  const message = shop.stripe.makeMessage('checkout.session.expired', session);
  await shop.sendRaw('stripe-webhook', message);

  assert.equal((await shop.getOrder(ORDER)).status, 'cancelled');
  assert.equal(await shop.database.getStock('test-part'), 3);
});

test('refuses a message that Stripe did not sign', async () => {
  const session = { metadata: { order_number: ORDER }, payment_status: 'paid' };
  const fake = shop.stripe.makeMessage('checkout.session.completed', session, 'whsec_wrong');
  const { status } = await shop.sendRaw('stripe-webhook', fake);

  assert.equal(status, 400);
  assert.equal((await shop.getOrder(ORDER)).status, 'waiting for payment');
});

test('waits when the payment is not finished yet', async () => {
  const session = { metadata: { order_number: ORDER }, payment_status: 'unpaid' };
  await shop.sendRaw(
    'stripe-webhook',
    shop.stripe.makeMessage('checkout.session.completed', session),
  );
  assert.equal((await shop.getOrder(ORDER)).status, 'waiting for payment');
});

test('ignores payments that did not start on this website', async () => {
  const message = shop.stripe.makeMessage('checkout.session.completed', { metadata: {} });
  const { status } = await shop.sendRaw('stripe-webhook', message);
  assert.equal(status, 200);
});

test('asks Stripe to try again when the database is down', async (t) => {
  hideServerLog(t);
  const session = { metadata: { order_number: ORDER } };
  const message = shop.stripe.makeMessage('checkout.session.expired', session);
  shop.supabase.isBroken = true;

  const { status } = await shop.sendRaw('stripe-webhook', message);
  assert.equal(status, 500);
});
