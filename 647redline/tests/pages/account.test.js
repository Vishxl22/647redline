// Account page: sign up, log in, forgotten passwords and saved details.

import assert from 'node:assert/strict';
import { after, before, beforeEach, describe, test } from 'node:test';
import { fillDelivery, openCart } from '../helpers/shopping.js';
import { addPart } from '../helpers/test-data.js';
import { openPage } from '../helpers/test-page.js';
import { TestShop } from '../helpers/test-shop.js';

const EMAIL = 'sam@example.com';
const PASSWORD = 'test password';

let shop;

before(async () => {
  addPart({ id: 'test-part' });
  shop = await TestShop.open();
});

after(() => shop.close());
beforeEach(() => shop.reset());

async function waitForGarage(page) {
  await page.waitFor(() => page.address === 'garage.html', 'the garage to open');
}

async function signUp() {
  const page = await openPage('account.html', { keepStorage: false });
  page.click('[data-show="sign-up-box"]');
  page.type('#sign-up-name', 'Sam Driver');
  page.type('#sign-up-email', EMAIL);
  page.type('#sign-up-password', PASSWORD);
  page.click('#sign-up-form [type="submit"]');
  await waitForGarage(page);
}

test('a new customer signs up and lands in the garage', async () => {
  await signUp();
  assert.equal(shop.login.people.length, 1);
});

test('a wrong password shows a message, the right one opens the garage', async () => {
  await shop.signUp();
  shop.cookies.empty();
  const page = await openPage('account.html', { keepStorage: false });

  page.type('#log-in-email', EMAIL);
  page.type('#log-in-password', 'wrong');
  page.click('#log-in-form [type="submit"]');
  await page.waitForText('#log-in-message', 'Wrong email or password.');

  page.type('#log-in-password', PASSWORD);
  page.click('#log-in-form [type="submit"]');
  await waitForGarage(page);
});

test('the emailed link opens the new password box', async () => {
  await shop.signUp();
  const page = await openPage('account.html', { keepStorage: false });
  page.click('[data-show="forgot-box"]');
  page.type('#forgot-email', EMAIL);
  page.click('#forgot-form [type="submit"]');
  await page.waitForText('#forgot-form .message', 'a link is on its way');

  const [link] = shop.resend.emails[0].text.match(/http\S+/);
  const linkPage = await openPage(link);
  assert.ok(linkPage.isShown('#reset-box'));
  linkPage.type('#reset-password', 'a new password');
  linkPage.click('#reset-form [type="submit"]');
  await waitForGarage(linkPage);
});

test('saved details fill in the cart', async () => {
  await signUp();
  const page = await openPage('account.html');
  await page.waitUntilShown('#details-box');
  page.type('#my-city', 'Toronto');
  page.choose('#my-province', 'ON');
  page.click('#details-form [type="submit"]');
  await page.waitForText('#details-form .message', 'Saved.');

  await shop.database.setStock('test-part', 3);
  localStorage.setItem('redline-cart', JSON.stringify([{ sku: 'test-part', quantity: 1 }]));
  const cart = await openPage('cart.html');
  await cart.waitUntilShown('#city');
  await cart.waitFor(() => cart.find('#city').value === 'Toronto', 'the saved city');
  assert.equal(cart.find('#full-name').value, 'Sam Driver');
  assert.equal(cart.find('#province').value, 'ON');
});

test('a guest can still use the cart', async () => {
  await shop.database.setStock('test-part', 3);
  const page = await openCart([{ sku: 'test-part', quantity: 1 }]);
  assert.equal(page.find('#full-name').value, '');

  await fillDelivery(page);
  assert.equal(page.findAll('#save-details').length, 0);
});

describe('saving the delivery details at checkout', () => {
  async function openCartLoggedIn() {
    await signUp();
    await shop.database.setStock('test-part', 3);
    localStorage.setItem('redline-cart', JSON.stringify([{ sku: 'test-part', quantity: 1 }]));

    const cart = await openPage('cart.html');
    await cart.waitUntilShown('#full-name');
    await cart.waitFor(() => cart.find('#full-name').value !== '', 'the saved name');
    await fillDelivery(cart, { phone: '647-555-0199', street: '9 New Road' });
    return cart;
  }

  async function pay(cart) {
    cart.click('#pay-button');
    await cart.waitFor(() => cart.address.startsWith('https://checkout.stripe.com'), 'Stripe');
    return shop.database.getOne('select * from customers where email = $1', [EMAIL]);
  }

  test('keeps the phone and address for next time', async () => {
    const customer = await pay(await openCartLoggedIn());

    assert.equal(customer.phone, '647-555-0199');
    assert.equal(customer.street, '9 New Road');
    assert.equal(customer.city, 'Toronto');
    assert.equal(customer.province, 'ON');
    assert.equal(customer.postal_code, 'M5V 2T6');
  });

  test('saves nothing when the customer unticks it', async () => {
    const cart = await openCartLoggedIn();
    cart.click('#save-details');
    const customer = await pay(cart);

    assert.equal(customer.phone, '');
    assert.equal(customer.street, '');
  });

  test('a login that ran out does not stop the payment', async () => {
    const cart = await openCartLoggedIn();
    shop.cookies.empty();
    const customer = await pay(cart);

    assert.equal(customer.street, '');
  });
});

test('logging out goes home and shows the login again', async () => {
  await signUp();
  const page = await openPage('account.html');
  await page.waitUntilShown('#details-box');
  page.click('#log-out');
  await page.waitFor(() => page.address === 'index.html', 'the home page');

  const again = await openPage('account.html');
  assert.ok(again.isShown('#log-in-box'));
});

test('deleting the account asks for the password', async () => {
  await signUp();
  const page = await openPage('account.html');
  await page.waitUntilShown('#details-box');
  page.type('#delete-password', 'wrong');
  page.click('#delete-form [type="submit"]');
  await page.waitForText('#delete-form .message', 'Wrong');

  page.type('#delete-password', PASSWORD);
  page.click('#delete-form [type="submit"]');
  await page.waitFor(() => page.address === 'index.html', 'the home page');
  assert.deepEqual(shop.login.people, []);
});
