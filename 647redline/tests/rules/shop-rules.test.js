// Prices, sales, versions and fit: public/js/shop-rules.js

import assert from 'node:assert/strict';
import { beforeEach, describe, test } from 'node:test';
import {
  checkFit,
  findBySku,
  findProduct,
  getPrice,
  getToday,
  getVersions,
  isOnSale,
  makeSku,
} from '../../public/js/shop-rules.js';
import { addPart, COLOURS, makePart } from '../helpers/test-data.js';
import { changeSettings, resetSettings } from '../helpers/test-settings.js';

addPart({ id: 'test-colours', optionGroups: [COLOURS] });
addPart({ id: 'test-off-road', offRoad: true });

beforeEach(resetSettings);

describe('sales', () => {
  const part = makePart({
    price: 100,
    sale: { price: 80, starts: '2027-02-01', ends: '2027-02-14' },
  });

  test('the sale price counts on the first and last day', () => {
    assert.equal(getPrice(part, '2027-02-01'), 80);
    assert.equal(getPrice(part, '2027-02-14'), 80);
  });

  test('the normal price comes back the day before and the day after', () => {
    assert.equal(getPrice(part, '2027-01-31'), 100);
    assert.equal(getPrice(part, '2027-02-15'), 100);
  });

  test('a part without a sale is never on sale', () => {
    assert.equal(isOnSale(makePart()), false);
  });

  test('the day changes at midnight in Toronto, not in London', (t) => {
    t.mock.timers.enable({ apis: ['Date'], now: new Date('2027-02-01T03:00:00Z') });
    assert.equal(getToday(), '2027-01-31');
  });
});

describe('versions', () => {
  test('a part with no options has one version, named after the part', () => {
    const versions = getVersions(makePart({ id: 'spacer' }));
    assert.deepEqual(versions, [{ sku: 'spacer', choiceIds: [], optionText: '' }]);
  });

  test('two option groups give every mix', () => {
    const sizes = {
      name: 'Size',
      choices: [
        { id: 's', name: 'S' },
        { id: 'l', name: 'L' },
      ],
    };
    const versions = getVersions(makePart({ id: 'hose', optionGroups: [COLOURS, sizes] }));

    assert.deepEqual(
      versions.map((version) => version.sku),
      ['hose--red--s', 'hose--red--l', 'hose--black--s', 'hose--black--l'],
    );
    assert.equal(versions[1].optionText, 'Colour: Red, Size: L');
  });

  test('a SKU finds its own version again', () => {
    const match = findBySku('test-colours--black');
    assert.equal(match.product.id, 'test-colours');
    assert.equal(match.version.optionText, 'Colour: Black');
  });

  test('a SKU that is missing its colour finds nothing', () => {
    assert.equal(findBySku('test-colours'), null);
    assert.equal(findBySku(undefined), null);
  });

  test('makeSku joins the part and its choices', () => {
    assert.equal(makeSku({ id: 'hose' }, ['red', 'l']), 'hose--red--l');
  });
});

describe('fit', () => {
  const part = makePart({
    fits: [
      { model: '350Z', from: 2003, to: 2006, engine: 'VQ35DE', sure: true },
      { model: 'Q50', from: 2014, to: 2015, engine: '*', sure: false },
    ],
  });

  // car, the answer we want
  const cases = [
    [{ model: '350Z', year: 2003, engine: 'VQ35DE' }, 'fits'],
    [{ model: '350Z', year: 2006, engine: 'VQ35DE' }, 'fits'],
    [{ model: '350Z', year: 2007, engine: 'VQ35DE' }, 'no'],
    [{ model: '350Z', year: 2006, engine: 'VQ35HR' }, 'no'],
    [{ model: '370Z', year: 2005, engine: 'VQ35DE' }, 'no'],
    [{ model: 'Q50', year: 2015, engine: 'any engine' }, 'check'],
    [null, 'unknown'],
  ];

  for (const [car, answer] of cases) {
    const name = car ? `${car.year} ${car.model} ${car.engine}` : 'no car picked';

    test(`${name}: ${answer}`, () => {
      assert.equal(checkFit(part, car), answer);
    });
  }
});

describe('off-road parts', () => {
  test('are hidden while the setting is off', () => {
    assert.equal(findProduct('test-off-road'), undefined);
    assert.equal(findBySku('test-off-road'), null);
  });

  test('show when the setting is on', () => {
    changeSettings({ offRoadParts: { show: true } });
    assert.equal(findProduct('test-off-road').id, 'test-off-road');
  });
});
