// The Audi and VW parts: which cars they are for.

import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import { checkFit, findProduct } from '../../public/js/shop-rules.js';

for (const id of ['mqb-charge-pipes', 'mqb-intake']) {
  describe(id, () => {
    const fit = (model, year, engine) => checkFit(findProduct(id), { model, year, engine });

    test('is offered for the 1.8T and 2.0T Audi and VW cars', () => {
      for (const car of [
        ['A3', 2016, '1.8T'],
        ['S3', 2018, '2.0T'],
        ['GTI', 2017, '2.0T'],
        ['Golf R', 2019, '2.0T'],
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
