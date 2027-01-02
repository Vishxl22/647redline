// The cars and engine shown next to a part's name.

import assert from 'node:assert/strict';
import { test } from 'node:test';
import { carsText, titleHtml, underTitleHtml } from '../../public/js/product-parts.js';
import { makePart } from '../helpers/test-data.js';

const sedan = { model: 'G35 sedan', from: 2003, to: 2006, engine: 'VQ35DE', sure: true };
const coupe = { model: 'G35 coupe', from: 2003, to: 2007, engine: 'VQ35DE', sure: true };
const newerZ = { model: '350Z', from: 2007, to: 2008, engine: 'VQ35HR', sure: true };

test('the title says G35 only when both the sedan and the coupe fit', () => {
  assert.equal(carsText(makePart({ fits: [newerZ, sedan, coupe] })), '350Z, G35');
  assert.equal(carsText(makePart({ fits: [newerZ, sedan] })), '350Z, G35 sedan');
});

test('each car is listed once', () => {
  assert.equal(carsText(makePart({ fits: [newerZ, { ...newerZ, from: 2003 }] })), '350Z');
});

test('the title holds plain text, never HTML', () => {
  assert.ok(titleHtml(makePart({ name: 'Part <b>' })).startsWith('Part &lt;b&gt; <small'));
});

test('the line under the title shows the engines we are sure about, and the maker', () => {
  const hybrid = { model: 'Q50', from: 2014, to: 2015, engine: 'Hybrid or not sure', sure: false };
  const anyEngine = { ...hybrid, engine: '*' };

  assert.match(
    underTitleHtml(makePart({ fits: [sedan, newerZ, hybrid] })),
    />For VQ35DE and VQ35HR</,
  );
  const threeEngines = ['1.8T', '2.0T', '2.0T IS38'].map((engine) => ({ ...hybrid, engine }));
  assert.match(underTitleHtml(makePart({ fits: threeEngines })), /For 1\.8T, 2\.0T and 2\.0T IS38/);
  assert.equal(underTitleHtml(makePart({ fits: [anyEngine] })), '');
  assert.match(underTitleHtml(makePart({ madeBy: 'A brand' })), />Made by A brand</);
});
