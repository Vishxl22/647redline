// Things that must stay true for the plenum spacer.

import assert from 'node:assert/strict';
import { test } from 'node:test';
import { findProduct, checkFit } from '../../public/js/shop-rules.js';

const spacer = findProduct('plenum-spacer');

test('fits the VQ35DE and never the VQ35HR', () => {
  assert.equal(checkFit(spacer, { model: '350Z', year: 2006, engine: 'VQ35DE' }), 'fits');
  assert.equal(checkFit(spacer, { model: 'G35 coupe', year: 2007, engine: 'VQ35DE' }), 'fits');
  assert.equal(checkFit(spacer, { model: '350Z', year: 2007, engine: 'VQ35HR' }), 'no');
  assert.equal(checkFit(spacer, { model: 'G35 sedan', year: 2007, engine: 'VQ35HR' }), 'no');
});

test('calls a gasket recommended, not mandatory', () => {
  const lines = [spacer.shortText, ...spacer.description, ...spacer.goodToKnow, ...spacer.inTheBox];
  const specs = spacer.specs.map(([name, value]) => `${name}: ${value}`);
  const gasketLines = [...lines, ...specs].filter((line) => /gasket/i.test(line));

  for (const line of gasketLines) {
    assert.match(line, /recommended/i);
    assert.doesNotMatch(line, /required|mandatory|must/i);
  }
});
