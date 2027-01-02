// A part with a made-up price must never reach payment.

import assert from 'node:assert/strict';
import { getVersions } from '../../../public/js/shop-rules.js';
import { makeCheckout } from '../../helpers/test-data.js';

export const sampleCheck = {
  name: 'cannot be bought while it is a sample',
  appliesTo: (product) => product.sample,

  async run(product, shop) {
    const [{ sku }] = getVersions(product);
    await shop.database.setStock(sku, 5);
    const items = [{ sku, quantity: 1 }];
    const { status } = await shop.send('checkout', makeCheckout({ items }));

    assert.equal(status, 400);
    assert.equal(shop.stripe.paymentPages.length, 0);
  },
};
