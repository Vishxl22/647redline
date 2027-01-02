// The thank you email a customer gets after paying: services/order-email.js

import assert from 'node:assert/strict';
import { test } from 'node:test';
import { makeThankYouEmail } from '../../services/order-email.js';

const PAID = { totalPaid: 245.5, tax: 0, siteAddress: 'https://shop.test' };

function makeOrder(changes = {}) {
  return {
    order_number: '647-1001',
    name: 'Sam Driver',
    phone: '416-555-0100',
    street: '1 Test Street',
    city: 'Toronto',
    province: 'ON',
    postal_code: 'M5V 2T6',
    shipping_name: 'Standard, tracked',
    shipping_price: 20,
    fit_check: 'not needed',
    order_items: [
      { product_name: 'Test intake', option_text: 'Colour: Red', quantity: 2, price: 100 },
      { product_name: 'Test clamp', option_text: '', quantity: 1, price: 25.5 },
    ],
    ...changes,
  };
}

test('says thanks, and gives the order number', () => {
  const { subject, text } = makeThankYouEmail(makeOrder(), PAID);

  assert.equal(subject, 'Thanks for your order 647-1001');
  assert.match(text, /^Hi Sam Driver,/);
  assert.match(text, /Thanks for buying from 647Redline!/);
  assert.match(text, /Your order number is 647-1001\./);
});

test('lists every part, the shipping and the total', () => {
  const { text } = makeThankYouEmail(makeOrder(), PAID);

  assert.ok(text.includes('2 x Test intake (Colour: Red): $200 CAD\n'));
  assert.ok(text.includes('1 x Test clamp: $25.50 CAD\n'));
  assert.ok(text.includes('Shipping, Standard, tracked: $20 CAD\n'));
  assert.ok(text.includes('Total paid: $245.50 CAD\n'));
});

test('shows tax only when some was paid', () => {
  const without = makeThankYouEmail(makeOrder(), PAID);
  const withTax = makeThankYouEmail(makeOrder(), { ...PAID, totalPaid: 277.42, tax: 31.92 });

  assert.doesNotMatch(without.text, /Tax/);
  assert.ok(withTax.text.includes('Tax: $31.92 CAD\nTotal paid: $277.42 CAD'));
});

test('shows where it ships, so the customer can catch a mistake', () => {
  const { text } = makeThankYouEmail(makeOrder(), PAID);
  assert.ok(text.includes('1 Test Street\nToronto, ON M5V 2T6\nPhone: 416-555-0100'));
});

test('asks for a fit photo only when the order needs one', () => {
  const normal = makeThankYouEmail(makeOrder(), PAID);
  const needsPhoto = makeThankYouEmail(makeOrder({ fit_check: 'waiting for photo' }), PAID);

  assert.doesNotMatch(normal.text, /photo/);
  assert.match(needsPhoto.text, /photo of your dash/);
  assert.ok(needsPhoto.text.includes('https://shop.test/order.html'));
});

test('no gaps or code words reach the customer', () => {
  for (const fit_check of ['not needed', 'waiting for photo']) {
    const { text } = makeThankYouEmail(makeOrder({ fit_check }), PAID);
    assert.doesNotMatch(text, /undefined|null|NaN|\[object/);
  }
});
