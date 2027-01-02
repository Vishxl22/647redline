// Box size and shipping prices: services/shipping.js

import assert from 'node:assert/strict';
import { after, beforeEach, describe, test } from 'node:test';
import { CustomerError } from '../../services/replies.js';
import { getShippingRates, packOneBox } from '../../services/shipping.js';
import { FakeInternet } from '../helpers/fake-internet.js';
import { FakeShippo, makeRate } from '../helpers/fake-shippo.js';
import { makeAddress, makePart } from '../helpers/test-data.js';
import { changeSettings, resetSettings } from '../helpers/test-settings.js';
import { TEST_KEYS } from '../helpers/test-shop.js';

const shippo = new FakeShippo();
const internet = new FakeInternet([shippo]);
const items = [{ product: makePart({ weightKg: 2 }), quantity: 2 }];

internet.start();
after(() => internet.stop());

beforeEach(() => {
  shippo.reset();
  resetSettings();
});

test('one box fits every part: longest sides, heights and weights added up', () => {
  const flat = makePart({ weightKg: 1, boxCm: { length: 50, width: 10, height: 5 } });
  const tall = makePart({ weightKg: 2, boxCm: { length: 20, width: 30, height: 10 } });

  const box = packOneBox([
    { product: flat, quantity: 1 },
    { product: tall, quantity: 2 },
  ]);

  assert.deepEqual(box, { length: 50, width: 30, height: 25, weight: 5 });
});

test('flat shipping uses the prices in settings.js and does not ask Shippo', async () => {
  const rates = await getShippingRates(TEST_KEYS, items, makeAddress());
  assert.deepEqual(
    rates.map((rate) => rate.price),
    [20, 35],
  );
  assert.equal(shippo.shipments.length, 0);
});

describe('live shipping', () => {
  beforeEach(() => changeSettings({ shipping: { mode: 'live' } }));

  test('lists the cheapest first and leaves out other currencies', async () => {
    shippo.rates.push(makeRate('UPS', 'Ground', '5.00', 3, 'USD'));
    const rates = await getShippingRates(TEST_KEYS, items, makeAddress());

    assert.deepEqual(rates, [
      {
        code: 'canada post-regular',
        name: 'Canada Post Regular',
        days: 'About 6 business days',
        price: 18.55,
      },
      {
        code: 'purolator-express',
        name: 'Purolator Express',
        days: 'About 2 business days',
        price: 42.1,
      },
    ]);
  });

  test('sends the box and the address to Shippo', async () => {
    await getShippingRates(TEST_KEYS, items, makeAddress());
    const [shipment] = shippo.shipments;

    assert.equal(shipment.parcels[0].weight, '4');
    assert.equal(shipment.address_to.zip, 'M5V 2T6');
    assert.equal(shipment.address_from.street1, TEST_KEYS.SHIP_FROM_STREET);
  });

  test('tells the customer when there is no price', async () => {
    shippo.rates = [];
    await assert.rejects(getShippingRates(TEST_KEYS, items, makeAddress()), CustomerError);
  });

  test('stops when Shippo is broken', async () => {
    shippo.isBroken = true;
    await assert.rejects(getShippingRates(TEST_KEYS, items, makeAddress()), /Shippo answered 500/);
  });
});
