// The default pictures of My Garage.

import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { describe, test } from 'node:test';
import { cars } from '../../public/data/cars.js';
import { getDefaultPicture } from '../../public/js/garage/car-card.js';

const PUBLIC = new URL('../../public/', import.meta.url);
const SOURCES = readFileSync(new URL('media/cars/README.txt', PUBLIC), 'utf8');

describe('default pictures', () => {
  for (const car of cars.filter((item) => item.picture)) {
    test(`${car.model} ${car.from} to ${car.to}`, () => {
      const fileName = car.picture.split('/').pop();

      assert.ok(existsSync(new URL(car.picture, PUBLIC)), `${car.picture} is missing`);
      assert.ok(SOURCES.includes(fileName), `Say where ${fileName} is from in the README`);
      assert.equal(getDefaultPicture({ model: car.model, year: car.from }), car.picture);
    });
  }

  test('a car that is not in the list has no picture', () => {
    assert.equal(getDefaultPicture({ model: 'Other', year: 2005 }), '');
  });
});
