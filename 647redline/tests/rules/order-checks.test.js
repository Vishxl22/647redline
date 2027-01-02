// Checks on what a customer sends: services/order-checks.js and services/replies.js

import assert from 'node:assert/strict';
import { beforeEach, describe, test } from 'node:test';
import { readAddress, readItems } from '../../services/order-checks.js';
import { answer, CustomerError, readEmail, readText } from '../../services/replies.js';
import { addPart, makeAddress } from '../helpers/test-data.js';
import { resetSettings } from '../helpers/test-settings.js';
import { hideServerLog } from '../helpers/test-shop.js';

addPart({ id: 'test-part', price: 100 });
addPart({ id: 'test-sample', sample: true });
addPart({ id: 'test-off-road', offRoad: true });

beforeEach(resetSettings);

describe('cart items', () => {
  test('the price comes from products.js, not from the customer', () => {
    const [item] = readItems([{ sku: 'test-part', quantity: 2, price: 1 }]);
    assert.equal(item.price, 100);
    assert.equal(item.quantity, 2);
  });

  const one = { sku: 'test-part', quantity: 1 };
  const badCarts = {
    'an empty cart': [],
    'no cart at all': undefined,
    'more than 20 lines': Array(21).fill(one),
    'the same part twice': [one, one],
    'a part we do not sell': [{ sku: 'nothing', quantity: 1 }],
    'a sample part': [{ sku: 'test-sample', quantity: 1 }],
    'a hidden off-road part': [{ sku: 'test-off-road', quantity: 1 }],
    'a quantity of 0': [{ sku: 'test-part', quantity: 0 }],
    'a negative quantity': [{ sku: 'test-part', quantity: -1 }],
    'half a part': [{ sku: 'test-part', quantity: 1.5 }],
    'a quantity over 99': [{ sku: 'test-part', quantity: 100 }],
    'an empty line': [null],
  };

  for (const [name, items] of Object.entries(badCarts)) {
    test(`refuses ${name}`, () => {
      assert.throws(() => readItems(items), CustomerError);
    });
  }
});

describe('address', () => {
  test('tidies up the postal code and the email', () => {
    const address = readAddress(makeAddress({ postalCode: 'm5v2t6', email: ' Sam@Example.com ' }));
    assert.equal(address.postalCode, 'M5V 2T6');
    assert.equal(address.email, 'sam@example.com');
  });

  const badDetails = {
    'a US state': { province: 'NY' },
    'a US ZIP code': { postalCode: '90210' },
    'no name': { name: '   ' },
    'no street': { street: undefined },
    'no phone': { phone: '' },
    'a broken email': { email: 'sam@nowhere' },
    'a very long city': { city: 'x'.repeat(101) },
  };

  for (const [name, changes] of Object.entries(badDetails)) {
    test(`refuses ${name}`, () => {
      assert.throws(() => readAddress(makeAddress(changes)), CustomerError);
    });
  }

  test('refuses a missing address', () => {
    assert.throws(() => readAddress(undefined), CustomerError);
  });
});

describe('text', () => {
  test('removes spaces around it', () => {
    assert.equal(readText('  hello ', 'note', 10), 'hello');
  });

  test('an optional box can be empty', () => {
    assert.equal(readText(undefined, 'note', 10, false), '');
  });

  test('refuses something that is not text', () => {
    assert.throws(() => readText({ a: 1 }, 'note', 10), CustomerError);
  });

  test('refuses an email with a space in it', () => {
    assert.throws(() => readEmail('sam driver@example.com'), CustomerError);
  });
});

describe('answers', () => {
  test('a customer mistake explains itself', async () => {
    const response = await answer(() => {
      throw new CustomerError('Please check the city.');
    });
    assert.equal(response.status, 400);
    assert.deepEqual(await response.json(), { error: 'Please check the city.' });
  });

  test('our own mistake keeps the details private', async (t) => {
    hideServerLog(t);
    const response = await answer(() => {
      throw new Error('secret database password');
    });
    assert.equal(response.status, 500);
    assert.doesNotMatch(await response.text(), /secret/);
  });
});
