// The "Estimated power" chart on the product page. Runs for every part that has one.

import assert from 'node:assert/strict';
import { after, before, beforeEach, describe, test } from 'node:test';
import { powerEstimates } from '../../public/data/power-estimates.js';
import { openPage } from '../helpers/test-page.js';
import { TestShop } from '../helpers/test-shop.js';

let shop;
let page;

before(async () => {
  shop = await TestShop.open();
});

after(() => shop.close());

for (const estimate of powerEstimates) {
  for (const id of estimate.products) {
    describe(`${id} power chart`, () => {
      beforeEach(async () => {
        await shop.reset();
        page = await openPage(`product.html?id=${id}`);
        await page.waitUntilShown('#estimate-section');
      });

      test('adding mods never lowers the estimate', () => {
        const highs = estimate.setups.map((setup, index) => {
          page.click(`[name="setup"][value="${index}"]`);
          return Number(page.text('#estimate-total').match(/to (\d+)/)[1]);
        });
        assert.equal(Math.max(...highs), highs[highs.length - 1]);
        assert.ok(highs.every((high) => high >= highs[0]));
      });

      test('Play runs to the top of the chart', () => {
        page.click('#estimate-play');
        page.playFor(10);
        const highest = estimate.stockCurve[estimate.stockCurve.length - 1][0];

        assert.equal(page.text('#estimate-play'), 'Play');
        assert.equal(Number(page.find('#estimate-slider').value), highest);
      });

      test('the off-road note shows only for off-road mods', () => {
        estimate.setups.forEach((setup, index) => {
          page.click(`[name="setup"][value="${index}"]`);
          const isOffRoad = estimate.mods.some((mod) => mod.offRoad && setup.mods.includes(mod.id));
          assert.equal(page.isShown('#estimate-off-road'), isOffRoad, setup.name);
        });
      });

      test('the notes show only for the mods in the setup', () => {
        estimate.setups.forEach((setup, index) => {
          page.click(`[name="setup"][value="${index}"]`);
          for (const mod of estimate.mods.filter((item) => item.note)) {
            const isShown = page.text('#estimate-notes').includes(mod.note);
            assert.equal(isShown, setup.mods.includes(mod.id), `${setup.name}: ${mod.name}`);
          }
        });
      });

      test('"Ask about this setup" carries the mods to the contact page', async () => {
        const last = estimate.setups.length - 1;
        page.click(`[name="setup"][value="${last}"]`);
        const contact = await openPage(page.find('#bundle-link').getAttribute('href'));

        const wanted = estimate.mods.filter(
          (mod) => !mod.offRoad && estimate.setups[last].mods.includes(mod.id),
        );
        for (const mod of wanted) {
          assert.ok(contact.find('#message').value.includes(mod.name), `${mod.name} is missing`);
        }
      });

      if (estimate.hasEngineSound) {
        test('with the sound on, Play starts the recording and the chart follows it', () => {
          page.click('#engine-sound-on');
          page.click('#estimate-play');

          assert.equal(page.text('#estimate-play'), 'Pause');
          assert.notEqual(page.text('#estimate-rpm'), '');
          page.click('#estimate-play');
          assert.equal(page.text('#estimate-play'), 'Play');
        });
      }
    });
  }
}
