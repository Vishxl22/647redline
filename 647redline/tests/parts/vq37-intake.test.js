// Things that must stay true for the long tube intakes.

import assert from 'node:assert/strict';
import { test } from 'node:test';
import { checkFit, findProduct, getVersions } from '../../public/js/shop-rules.js';

const intake = findProduct('vq37-intake');

test('red and black filters have their own stock', () => {
  const skus = getVersions(intake).map((version) => version.sku);
  assert.ok(skus.includes('vq37-intake--red'));
  assert.ok(skus.includes('vq37-intake--black'));
});

test('fits the 370Z and never the Q50', () => {
  assert.equal(checkFit(intake, { model: '370Z', year: 2015, engine: 'VQ37VHR' }), 'fits');
  assert.equal(checkFit(intake, { model: 'Q50', year: 2014, engine: 'VQ37VHR' }), 'no');
});
