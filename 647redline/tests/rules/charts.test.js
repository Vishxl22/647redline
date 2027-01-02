// The maths behind the power and dyno charts, and the month check.

import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import { powerEstimates } from '../../public/data/power-estimates.js';
import { products } from '../../public/data/products.js';
import { openPage } from '../helpers/test-page.js';

// These files read the size of the browser window as they load, so open a page first.
await openPage('404.html');
const { readBetween } = await import('../../public/js/product/dyno-chart.js');
const { rpmAt } = await import('../../public/js/product/engine-sound.js');
const { addGains } = await import('../../public/js/product/power-estimate.js');
const { pickVersion } = await import('../../public/js/product/year-check.js');

describe('adding up power', () => {
  test('one mod counts in full', () => assert.equal(addGains([10], 0.75), 10));
  test('the biggest counts in full and the rest in part', () => {
    assert.equal(addGains([4, 10, 8], 0.5), 16);
  });
  test('no mods add nothing', () => assert.equal(addGains([], 0.75), 0));
});

describe('reading between two dyno points', () => {
  const points = [
    { rpm: 2000, power: 100 },
    { rpm: 3000, power: 200 },
  ];

  test('halfway', () => assert.equal(readBetween(points, 'rpm', 2500, 'power'), 150));
  test('before the first point', () => assert.equal(readBetween(points, 'rpm', 0, 'power'), 100));
  test('after the last point', () => assert.equal(readBetween(points, 'rpm', 9000, 'power'), 200));
});

test('the engine sound only ever goes up in RPM', () => {
  for (let second = 0; second < 9; second += 0.5) {
    assert.ok(rpmAt(second + 0.5) >= rpmAt(second), `RPM drops after ${second} seconds`);
  }
});

test('the build month picks the version before and after the change', () => {
  const check = { cutoffYear: 2015, cutoffMonth: 7, beforeChoice: 'old', afterChoice: 'new' };

  assert.equal(pickVersion(check, 2015, 6), 'old');
  assert.equal(pickVersion(check, 2014, 12), 'old');
  assert.equal(pickVersion(check, 2015, 8), 'new');
  assert.equal(pickVersion(check, 2016, 1), 'new');
});

// These run for every engine in data/power-estimates.js, including ones you add later.
for (const estimate of powerEstimates) {
  describe(`${estimate.engine} power numbers`, () => {
    const modIds = estimate.mods.map((mod) => mod.id);

    test('every button uses mods that exist', () => {
      for (const setup of estimate.setups) {
        for (const id of setup.mods) {
          assert.ok(modIds.includes(id), `"${setup.name}" uses the unknown mod "${id}"`);
        }
      }
    });

    test('every mod has a low, a high and a source', () => {
      for (const mod of estimate.mods) {
        assert.ok(mod.low <= mod.high, `${mod.name}: low is above high`);
        assert.ok(mod.source && mod.links.length > 0, `${mod.name} has no source`);
      }
    });

    test('every line fits on the chart', () => {
      const stock = estimate.stockCurve.map(([, power]) => power);

      for (const setup of estimate.setups) {
        const picked = estimate.mods.filter((mod) => setup.mods.includes(mod.id));
        const gain = addGains(
          picked.map((mod) => mod.high),
          estimate.shareOfExtraMods,
        );
        assert.ok(
          Math.max(...stock) + gain <= estimate.highestPower,
          `"${setup.name}" goes over the top`,
        );
      }
      assert.ok(Math.min(...stock) >= estimate.lowestPower);
    });

    test('the parts it belongs to exist', () => {
      for (const id of estimate.products) {
        assert.ok(
          products.some((product) => product.id === id),
          `No part is called ${id}`,
        );
      }
    });
  });
}
