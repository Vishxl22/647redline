// How prices, stock and customer text are shown: public/js/helpers.js and product-parts.js

import assert from 'node:assert/strict';
import { beforeEach, describe, test } from 'node:test';
import { describeCar, escapeHtml, formatPrice, photoHtml } from '../../public/js/helpers.js';
import { getProductTotals, priceHtml, soldHtml, stockText } from '../../public/js/product-parts.js';
import { COLOURS, makePart, TEST_CAR } from '../helpers/test-data.js';
import { changeSettings, resetSettings } from '../helpers/test-settings.js';

beforeEach(resetSettings);

test('prices show cents only when there are some', () => {
  assert.equal(formatPrice(175), '$175 CAD');
  assert.equal(formatPrice(18.5), '$18.50 CAD');
});

test('a car reads as year, model and engine', () => {
  assert.equal(describeCar(TEST_CAR), '2005 350Z (VQ35DE)');
});

test('customer text cannot add code to the page', () => {
  const text = escapeHtml(`<script>alert("it's bad & worse")</script>`);
  assert.equal(text, '&lt;script&gt;alert(&quot;it&#39;s bad &amp; worse&quot;)&lt;/script&gt;');
});

test('a sale shows both prices', () => {
  const part = makePart({
    price: 100,
    sale: { price: 80, starts: '2000-01-01', ends: '2999-01-01' },
  });
  const html = priceHtml(part);

  assert.match(html, /\$80 CAD/);
  assert.match(html, /<s>\$100 CAD<\/s>/);
});

describe('stock', () => {
  const cases = [
    [0, 'Sold out'],
    [1, 'Only 1 left'],
    [3, 'Only 3 left'],
    [4, '4 in stock'],
  ];

  for (const [count, words] of cases) {
    test(`${count}: ${words}`, () => assert.equal(stockText(count), words));
  }

  test('adds up every colour', () => {
    const part = makePart({ id: 'hose', optionGroups: [COLOURS] });
    const stock = {
      'hose--red': { inStock: 1, sold: 12 },
      'hose--black': { inStock: 2, sold: null },
    };
    assert.deepEqual(getProductTotals(part, stock), { inStock: 3, sold: 12 });
  });

  test('small sales numbers stay private', () => {
    assert.equal(soldHtml(9), '');
    assert.match(soldHtml(10), /10 sold/);
  });
});

describe('missing photos', () => {
  test('show a label while you are still adding them', () => {
    changeSettings({ showEmptySlots: true });
    assert.match(photoHtml('', 'Front view'), /Photo needed: Front view/);
  });

  test('show no label after launch', () => {
    assert.doesNotMatch(photoHtml('', 'Front view'), /Photo needed/);
  });
});
