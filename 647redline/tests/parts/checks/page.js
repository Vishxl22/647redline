// The product page opens and shows the part.

import assert from 'node:assert/strict';
import { escapeHtml, formatPrice } from '../../../public/js/helpers.js';
import { carsText } from '../../../public/js/product-parts.js';
import { getPrice } from '../../../public/js/shop-rules.js';
import { openPage } from '../../helpers/test-page.js';

export const pageCheck = {
  name: 'has a page that shows it',
  appliesTo: () => true,

  async run(product) {
    const page = await openPage(`product.html?id=${product.id}`, { keepStorage: false });
    await page.waitUntilShown('#stock-text');
    const html = page.find('#product-page').innerHTML;

    assert.equal(page.find('h1').textContent, `${product.name} /\u00a0${carsText(product)}`);
    assert.ok(page.text('#price').includes(formatPrice(getPrice(product))), 'the price is missing');
    assert.equal(page.findAll('.thumbnails button').length, product.photos.length);
    assert.equal(page.isShown('a[download]'), Boolean(product.installPdf));
    assert.equal(page.isShown('.off-road-notice'), product.offRoad);
    assert.ok(!html.includes('undefined') && !html.includes('NaN'), 'a detail is missing');
    assert.ok(product.inTheBox.every((item) => page.text('#product-page').includes(item)));
    assert.ok(!html.includes(escapeHtml('<')), 'products.js should hold plain text, not HTML');
  },
};
