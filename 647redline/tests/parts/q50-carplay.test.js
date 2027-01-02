// Things that must stay true for the CarPlay module.

import assert from 'node:assert/strict';
import { test } from 'node:test';
import { pickVersion } from '../../public/js/product/year-check.js';
import { checkFit, findProduct } from '../../public/js/shop-rules.js';

const carplay = findProduct('q50-carplay');

test('asks for a photo of the dash before it ships', () => {
  assert.equal(carplay.needsFitCheck, true);
});

test('a car registered as a 2014 needs WZIN-4, and 2016 or newer needs WZIN-1', () => {
  assert.equal(pickVersion(carplay.yearCheck, 2014), 'wzin-4');
  assert.equal(pickVersion(carplay.yearCheck, 2016), 'wzin-1');
});

test('the site does not guess the version for a 2015', () => {
  assert.equal(pickVersion(carplay.yearCheck, 2015), '');
  assert.ok(carplay.yearCheck.contactNotes[2015]);
});

test('a 2015 car is asked to check with us first', () => {
  assert.equal(checkFit(carplay, { model: 'Q50', year: 2015, engine: 'VQ37VHR' }), 'check');
});

test('does not show up for a Z', () => {
  assert.equal(checkFit(carplay, { model: '370Z', year: 2015, engine: 'VQ37VHR' }), 'no');
});
