// Steps a customer takes that several tests need.

import { openPage } from './test-page.js';
import { makeAddress } from './test-data.js';

// Opens the cart page with these parts in it: [{ sku: 'test-part', quantity: 1 }]
export async function openCart(items, car = null) {
  await openPage('404.html', { keepStorage: false });
  localStorage.setItem('redline-cart', JSON.stringify(items));
  localStorage.setItem('redline-car', JSON.stringify(car));

  const page = await openPage('cart.html');
  await page.waitUntilShown('.cart-line');
  return page;
}

// Fills in the delivery form and waits for the shipping prices.
export async function fillDelivery(page, changes = {}) {
  const address = makeAddress(changes);

  page.type('#full-name', address.name);
  page.type('#email', address.email);
  page.type('#phone', address.phone);
  page.type('#street', address.street);
  page.type('#city', address.city);
  page.choose('#province', address.province);
  page.type('#postal-code', address.postalCode);

  if (!page.find('#car').value) {
    page.type('#car', '2005 350Z');
  }

  page.click('#rates-button');
  await page.waitUntilShown('#pay-button');
}
