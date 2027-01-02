// Things that must stay true for the short intakes.

import assert from 'node:assert/strict';
import { test } from 'node:test';
import { checkFit, findProduct } from '../../public/js/shop-rules.js';

const intake = findProduct('short-intake');

test('fits both engines', () => {
  assert.equal(checkFit(intake, { model: '350Z', year: 2007, engine: 'VQ35HR' }), 'fits');
  assert.equal(checkFit(intake, { model: 'Q50', year: 2014, engine: 'VQ37VHR' }), 'fits');
  assert.equal(checkFit(intake, { model: 'Q60', year: 2015, engine: 'VQ37VHR' }), 'fits');
});

test('asks Q50 hybrid owners to check first', () => {
  const car = { model: 'Q50', year: 2015, engine: 'Hybrid or not sure' };
  assert.equal(checkFit(intake, car), 'check');
});

test('never fits the older 350Z or the turbo Q50', () => {
  assert.equal(checkFit(intake, { model: '350Z', year: 2005, engine: 'VQ35DE' }), 'no');
  assert.equal(checkFit(intake, { model: 'Q50', year: 2018, engine: 'VR30DDTT' }), 'no');
});
