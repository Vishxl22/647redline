// The cart and chosen car kept in the browser: public/js/storage.js

import assert from 'node:assert/strict';
import { beforeEach, test } from 'node:test';
import {
  clearCart,
  getCar,
  getCart,
  getCartQuantity,
  saveCar,
  setCartQuantity,
} from '../../public/js/storage.js';
import { addPart, TEST_CAR } from '../helpers/test-data.js';
import { openPage } from '../helpers/test-page.js';
import { resetSettings } from '../helpers/test-settings.js';

addPart({ id: 'test-part' });
addPart({ id: 'test-other' });

let page;

beforeEach(async () => {
  resetSettings();
  page = await openPage('404.html', { keepStorage: false });
});

test('the cart starts empty', () => {
  assert.deepEqual(getCart(), []);
  assert.equal(page.text('#cart-count'), '0');
});

test('the number in the header counts every part', () => {
  setCartQuantity('test-part', 2);
  setCartQuantity('test-other', 1);
  assert.equal(page.text('#cart-count'), '3');
});

test('setting a quantity again replaces it', () => {
  setCartQuantity('test-part', 2);
  setCartQuantity('test-part', 5);
  assert.equal(getCartQuantity('test-part'), 5);
  assert.equal(getCart().length, 1);
});

test('a quantity of 0 removes the part', () => {
  setCartQuantity('test-part', 2);
  setCartQuantity('test-part', 0);
  assert.deepEqual(getCart(), []);
});

test('a part we stopped selling leaves the cart', () => {
  localStorage.setItem('redline-cart', JSON.stringify([{ sku: 'old-part', quantity: 1 }]));
  assert.deepEqual(getCart(), []);
});

test('damaged storage counts as an empty cart', () => {
  localStorage.setItem('redline-cart', '{not json');
  assert.deepEqual(getCart(), []);
});

test('clearing the cart keeps the car', () => {
  saveCar(TEST_CAR);
  setCartQuantity('test-part', 1);
  clearCart();
  assert.deepEqual(getCart(), []);
  assert.deepEqual(getCar(), TEST_CAR);
});
