// The Audi and VW charge pipes, and the turbo muffler delete that is sold next to them.

import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import { checkFit, findProduct } from '../../public/js/shop-rules.js';
import { openPage } from '../helpers/test-page.js';

for (const id of ['mqb-charge-pipes', 'mqb-muffler-delete']) {
  describe(id, () => {
    const fit = (model, year, engine) => checkFit(findProduct(id), { model, year, engine });

    test('is offered for the 1.8T and 2.0T Audi and VW cars', () => {
      for (const car of [
        ['A3', 2016, '1.8T'],
        ['S3', 2018, '2.0T IS38'],
        ['GTI', 2017, '2.0T'],
        ['Golf R', 2019, '2.0T IS38'],
        ['Golf SportWagen', 2019, '1.8T'],
      ]) {
        assert.notEqual(fit(...car), 'no', car.join(' '));
      }
    });

    test('does not fit other engines or the Nissan and Infiniti cars', () => {
      assert.equal(fit('A3', 2016, 'Other'), 'no');
      assert.equal(fit('Golf', 2020, '1.4T'), 'no');
      assert.equal(fit('370Z', 2015, 'VQ37VHR'), 'no');
    });
  });
}

test('the muffler delete costs extra, so the pipes never list it in the box', () => {
  const inTheBox = findProduct('mqb-charge-pipes').inTheBox.join(' ');
  assert.doesNotMatch(inTheBox, /muffler/i);
});

test('each page links to the other part and shows its price', async () => {
  const pipesPage = await openPage('product.html?id=mqb-charge-pipes');
  const toDelete = pipesPage.find('a[href="product.html?id=mqb-muffler-delete"]');
  assert.match(toDelete.parentElement.textContent, /\$35/);

  const deletePage = await openPage('product.html?id=mqb-muffler-delete');
  const toPipes = deletePage.find('a[href="product.html?id=mqb-charge-pipes"]');
  assert.match(toPipes.parentElement.textContent, /\$300/);
});
