// Runs every check on every part in products.js. A new part is tested as soon as you add it.
// The checks are in the checks folder.

import assert from 'node:assert/strict';
import { after, before, beforeEach, describe, test } from 'node:test';
import { products } from '../../public/data/products.js';
import { TestShop } from '../helpers/test-shop.js';
import { checks } from './checks/index.js';

let shop;

before(async () => {
  shop = await TestShop.open();
});

after(() => shop.close());

beforeEach(async () => {
  await shop.reset();
  shop.showOffRoadParts(); // test the hidden ones too, before you turn them on
});

test('no two parts share an id', () => {
  const ids = products.map((product) => product.id);
  assert.equal(new Set(ids).size, ids.length);
});

for (const product of products) {
  describe(product.id, () => {
    for (const check of checks.filter((item) => item.appliesTo(product))) {
      test(check.name, () => check.run(product, shop));
    }
  });
}
