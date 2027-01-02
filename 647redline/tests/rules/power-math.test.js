// The maths behind My Garage: power now, parts to add, and price per hp.

import assert from 'node:assert/strict';
import { beforeEach, describe, test } from 'node:test';
import { powerEstimates } from '../../public/data/power-estimates.js';
import { products } from '../../public/data/products.js';
import {
  findEstimate,
  getCarPower,
  getKnownMods,
  getPricePerHp,
  getStockPeak,
  getUpgrades,
} from '../../public/js/power-math.js';
import { settings } from '../../public/js/settings.js';
import { changeSettings, resetSettings } from '../helpers/test-settings.js';

// A made-up engine, so changing a real number never breaks a test.
powerEstimates.push({
  engine: 'TEST',
  products: [],
  setups: [],
  stockCurve: [
    [4000, 100],
    [6000, 200],
  ],
  mods: [
    { id: 'big', name: 'Big part', low: 10, high: 20, source: '', usualPrice: { amount: 300 } },
    { id: 'small', name: 'Small part', low: 4, high: 8, source: '', usualPrice: { amount: 100 } },
    { id: 'pipes', name: 'Pipes', low: 5, high: 9, offRoad: true, usualPrice: { amount: 200 } },
    { id: 'no-price', name: 'Unknown price', low: 5, high: 9, source: '' },
    { id: 'ask', name: 'Ask us', low: 2, high: 4, source: '', askUs: true },
  ],
  shareOfExtraMods: 0.5,
});

function makeCar(changes = {}) {
  return { model: '350Z', year: 2005, engine: 'TEST', dynoHp: null, mods: [], ...changes };
}

const BIG_MOD = { kind: 'big', low: 10, high: 20 };

beforeEach(resetSettings);

describe('the power of a car', () => {
  test('a stock car makes stock power', () => {
    assert.deepEqual(getCarPower(makeCar(), []).now, { low: 200, high: 200 });
  });

  test('mods from any brand count', () => {
    const car = makeCar({ mods: [{ kind: 'other', low: 30, high: 40 }] });
    assert.deepEqual(getCarPower(car, []).now, { low: 230, high: 240 });
  });

  test('a dyno number beats the estimate, and new parts go on top of it', () => {
    const power = getCarPower(makeCar({ dynoHp: 215, mods: [BIG_MOD] }), [
      { low: 4, high: 8, price: 100 },
    ]);
    assert.deepEqual(power.now, { low: 215, high: 215 });
    assert.deepEqual(power.extra, { low: 2, high: 4 }); // half, because the big part is on already
    assert.deepEqual(power.next, { low: 217, high: 219 });
  });

  test('an engine without numbers still adds up the mods', () => {
    const power = getCarPower(makeCar({ engine: 'Other', mods: [BIG_MOD] }), []);
    assert.equal(power.now, null);
    assert.equal(power.next, null);
    assert.deepEqual(power.gainNow, { low: 10, high: 20 });
  });
});

describe('parts to add', () => {
  const ids = (car) => getUpgrades(car).map((upgrade) => upgrade.id);

  test('leaves out what the car has, off-road parts and parts without a price', () => {
    assert.deepEqual(ids(makeCar()), ['big', 'small', 'ask']);
    assert.deepEqual(ids(makeCar({ mods: [BIG_MOD] })), ['small', 'ask']);
  });

  test('off-road parts come back when they are switched on', () => {
    changeSettings({ offRoadParts: { ...settings.offRoadParts, show: true } });
    assert.ok(ids(makeCar()).includes('pipes'));
  });

  test('the price total and the price per hp', () => {
    const car = makeCar();
    const priced = getUpgrades(car).filter((upgrade) => upgrade.price !== null);
    const power = getCarPower(car, priced);

    assert.equal(power.price, 400);
    assert.deepEqual(power.extra, { low: 12, high: 24 });
    const perHp = getPricePerHp(power.price, power.extra);
    assert.equal(Math.round(perHp.best), 17);
    assert.equal(Math.round(perHp.worst), 33);
  });

  test('a part without a price adds power but nothing to the total', () => {
    const ask = getUpgrades(makeCar()).find((upgrade) => upgrade.id === 'ask');
    const power = getCarPower(makeCar(), [ask]);

    assert.equal(ask.price, null);
    assert.equal(power.price, 0);
    assert.deepEqual(power.extra, { low: 2, high: 4 });
  });
});

describe('our own parts', () => {
  const spacer = products.find((product) => product.id === 'plenum-spacer');
  const findSpacer = (car) => getUpgrades(car).find((upgrade) => upgrade.id === 'spacer');

  test('show the store price, also during a sale', (t) => {
    const car = makeCar({ engine: 'VQ35DE' });
    assert.equal(findSpacer(car).price, spacer.price);

    const oldSale = spacer.sale;
    spacer.sale = { price: 1, starts: '2000-01-01', ends: '2999-01-01' };
    t.after(() => (spacer.sale = oldSale));
    assert.equal(findSpacer(car).price, 1);
  });

  test('a part that does not fit the car is not suggested', () => {
    const q50 = makeCar({ model: 'Q50', year: 2014, engine: 'VQ37VHR' });
    assert.ok(!getUpgrades(q50).some((upgrade) => upgrade.id === 'intakes'));
  });
});

// These run for every real engine, including ones you add later.
for (const estimate of powerEstimates.filter((item) => item.engine !== 'TEST')) {
  describe(`${estimate.engine} in My Garage`, () => {
    test('the numbers can be found', () => {
      assert.equal(findEstimate(estimate.engine), estimate);
      assert.ok(getStockPeak(estimate) > 0);
      assert.ok(getKnownMods(estimate.engine).every((mod) => !mod.offRoad));
    });

    test('every mod has our part, a usual price with a link, "ask us", or is off-road', () => {
      for (const mod of estimate.mods.filter((item) => !item.offRoad)) {
        const isOurs = products.some((product) => product.id === mod.productId);
        const hasPrice = mod.usualPrice?.amount > 0 && mod.usualPrice.link.startsWith('https://');
        assert.ok(
          isOurs || hasPrice || mod.askUs,
          `${mod.name} needs a productId, a usualPrice or askUs`,
        );
      }
    });
  });
}
