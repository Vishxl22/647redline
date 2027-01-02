// A sale has real dates and a lower price.

import assert from 'node:assert/strict';

const DATE = /^\d{4}-\d{2}-\d{2}$/;

export const saleCheck = {
  name: 'has a sale that makes sense',
  appliesTo: (product) => Boolean(product.sale),

  run({ sale, price }) {
    assert.ok(sale.price > 0 && sale.price < price, 'the sale price must be below the price');
    assert.match(sale.starts, DATE, 'write starts like 2027-01-31');
    assert.match(sale.ends, DATE, 'write ends like 2027-01-31');
    assert.ok(sale.starts <= sale.ends, 'the sale ends before it starts');
  },
};
