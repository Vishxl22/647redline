// A customer can buy every version: product page, cart, payment, paid order.

import assert from 'node:assert/strict';
import { getPrice, getVersions } from '../../../public/js/shop-rules.js';
import { fillDelivery } from '../../helpers/shopping.js';
import { openPage } from '../../helpers/test-page.js';

async function buy(product, version, shop) {
  await shop.reset();
  shop.showOffRoadParts();
  await shop.database.setStock(version.sku, 1);

  const page = await openPage(`product.html?id=${product.id}`, { keepStorage: false });
  await page.waitUntilShown('#stock-text');
  version.choiceIds.forEach((id, index) => {
    page.click(`input[name="option-${index}"][value="${id}"]`);
  });
  page.click('#add-button');

  const cart = await openPage('cart.html');
  await cart.waitUntilShown('.cart-line');
  await fillDelivery(cart);
  if (product.offRoad) {
    cart.click('#agree-off-road');
    cart.click('#agree-not-on-road');
  }
  cart.click('#pay-button');
  await cart.waitFor(() => cart.address.startsWith('https://checkout.stripe.com'), 'Stripe');
  await shop.payFor('647-1001');
}

export const buyingCheck = {
  name: 'can be bought in every version',
  appliesTo: (product) => !product.sample,

  async run(product, shop) {
    for (const version of getVersions(product)) {
      await buy(product, version, shop);

      const order = await shop.getOrder('647-1001');
      const item = await shop.database.getOne('select * from order_items');

      assert.equal(order.status, 'paid');
      assert.equal(item.sku, version.sku);
      assert.equal(Number(item.price), getPrice(product));
      assert.equal(await shop.database.getStock(version.sku), 0);
    }
  },
};
