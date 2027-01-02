// Customers can pick every car this part fits. If not, they would never see "Fits your car".

import assert from 'node:assert/strict';
import { cars } from '../../../public/data/cars.js';

function isInPicker(model, year, engine) {
  return cars.some((car) => {
    const sameEngine = engine === '*' || car.engines.includes(engine);
    return car.model === model && year >= car.from && year <= car.to && sameEngine;
  });
}

export const carsCheck = {
  name: 'fits cars that are in the car picker',
  appliesTo: () => true,

  run(product) {
    for (const { model, from, to, engine } of product.fits) {
      assert.ok(from <= to, `${model}: "from" is after "to"`);

      for (let year = from; year <= to; year++) {
        assert.ok(isInPicker(model, year, engine), `Add ${year} ${model} ${engine} to cars.js`);
      }
    }
  },
};
