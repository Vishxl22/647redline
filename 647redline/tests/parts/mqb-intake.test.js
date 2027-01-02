// The Audi and VW intake: which cars it is for, and its sound clips.

import assert from 'node:assert/strict';
import { test } from 'node:test';
import { checkFit, findProduct } from '../../public/js/shop-rules.js';
import { openPage } from '../helpers/test-page.js';

const intake = findProduct('mqb-intake');
const fit = (model, year, engine) => checkFit(intake, { model, year, engine });

test('the intake fits the 1.8T and 2.0T Audi and VW cars', () => {
  assert.equal(fit('GTI', 2017, '2.0T'), 'fits');
  assert.equal(fit('Golf R', 2019, '2.0T IS38'), 'fits');
  assert.equal(fit('A3', 2016, '1.8T'), 'fits');
});

test('the Jetta GLI is asked to check with us first', () => {
  assert.equal(fit('Jetta GLI', 2020, '2.0T'), 'check');
});

test('the intake does not fit other engines or the Nissan and Infiniti cars', () => {
  assert.equal(fit('A3', 2016, 'Other'), 'no');
  assert.equal(fit('Golf', 2020, '1.4T'), 'no');
  assert.equal(fit('370Z', 2015, 'VQ37VHR'), 'no');
});

test('the page never says that nothing needs modifying, because the PCV line might', () => {
  assert.doesNotMatch(JSON.stringify(intake), /no (cutting|modif)|without (cutting|modif)/i);
});

test('the page plays both clips and starts on the intake only estimate', async () => {
  const page = await openPage('product.html?id=mqb-intake');
  await page.waitUntilShown('#sounds-section');
  assert.equal(page.findAll('#sounds-section video').length, 1);
  assert.equal(page.findAll('#sounds-section audio').length, 1);

  const picked = page.find('[name="setup"]:checked').parentElement.textContent.trim();
  assert.equal(picked, 'Intake only');
});
