// The block in products.js has everything the site needs.

import assert from 'node:assert/strict';

export const detailsCheck = {
  name: 'has all its details',
  appliesTo: () => true,

  run(product) {
    assert.match(product.id, /^[a-z0-9]+(-[a-z0-9]+)*$/, 'id: use small letters, numbers and -');
    assert.ok(product.name && product.shortText, 'name or shortText is empty');
    assert.match(product.name, /^647 /, 'name: start it with 647');
    assert.ok(['performance', 'tech'].includes(product.category), 'unknown category');
    assert.ok(product.price > 0, 'price must be above 0');
    assert.ok(product.photos.length > 0, 'add at least one photo, even with an empty file');
    assert.ok(product.inTheBox.length > 0, 'inTheBox is empty');
    assert.ok(product.fits.length > 0, 'fits is empty');

    // Live shipping needs these.
    const { length, width, height } = product.boxCm;
    assert.ok(length > 0 && width > 0 && height > 0, 'boxCm needs three sizes above 0');
    assert.ok(product.weightKg > 0, 'weightKg must be above 0');
  },
};
