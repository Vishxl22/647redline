// Things that must stay true for the CarPlay module.

import assert from 'node:assert/strict';
import { test } from 'node:test';
import { checkFit, findProduct } from '../../public/js/shop-rules.js';

const carplay = findProduct('q50-carplay');

test('asks for a photo of the dash before it ships', () => {
  assert.equal(carplay.needsFitCheck, true);
});

test('the version changes in July 2015', () => {
  assert.equal(carplay.buildDateCheck.cutoffYear, 2015);
  assert.equal(carplay.buildDateCheck.cutoffMonth, 7);
});

test('a 2015 car is asked to check with us first', () => {
  assert.equal(checkFit(carplay, { model: 'Q50', year: 2015, engine: 'VQ37VHR' }), 'check');
});

test('does not show up for a Z', () => {
  assert.equal(checkFit(carplay, { model: '370Z', year: 2015, engine: 'VQ37VHR' }), 'no');
});
