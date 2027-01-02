// The actions in database/tables.sql that move stock and money. They run on a real Postgres.

import assert from 'node:assert/strict';
import { after, before, beforeEach, describe, test } from 'node:test';
import { TestDatabase } from '../helpers/test-database.js';

const CUSTOMER = {
  name: 'Sam Driver',
  email: 'sam@example.com',
  phone: '416-555-0100',
  street: '1 Test Street',
  city: 'Toronto',
  province: 'ON',
  postal_code: 'M5V 2T6',
  car: '2005 350Z (VQ35DE)',
  shipping_name: 'Standard',
  shipping_price: 20,
  needs_fit_check: false,
  agreement_version: null,
  agreement_text: null,
};

let database;

before(async () => {
  database = await TestDatabase.open();
});

after(() => database.close());

beforeEach(async () => {
  await database.reset();
  await database.setStock('spacer', 3);
  await database.setStock('intake--red', 1);
});

function makeItem(sku, quantity) {
  return { sku, product_id: sku, product_name: sku, option_text: '', quantity, price: 100 };
}

async function createOrder(items, changes = {}) {
  const row = await database.getOne('select create_order($1, $2) as number', [
    { ...CUSTOMER, ...changes },
    items,
  ]);
  return row.number;
}

async function markPaid(orderNumber) {
  const row = await database.getOne(`select mark_order_paid($1, 'pi_test', 120) as is_new`, [
    orderNumber,
  ]);
  return row.is_new;
}

function getOrder(orderNumber) {
  return database.getOne('select * from orders where order_number = $1', [orderNumber]);
}

describe('new order', () => {
  test('takes the parts out of stock and waits for payment', async () => {
    const number = await createOrder([makeItem('spacer', 2)]);

    assert.equal(number, '647-1001');
    assert.equal(await database.getStock('spacer'), 1);
    assert.equal((await getOrder(number)).status, 'waiting for payment');
  });

  test('saves nothing when one of the parts is sold out', async () => {
    const items = [makeItem('spacer', 1), makeItem('intake--red', 2)];
    await assert.rejects(createOrder(items), /NOT_ENOUGH_STOCK/);

    assert.equal(await database.getStock('spacer'), 3);
    assert.deepEqual(await database.run('select * from orders'), []);
  });

  test('refuses a part that has no stock row', async () => {
    await assert.rejects(createOrder([makeItem('unknown', 1)]), /NOT_ENOUGH_STOCK/);
  });

  test('asks for a photo only when the part needs one', async () => {
    const plain = await createOrder([makeItem('spacer', 1)]);
    const checked = await createOrder([makeItem('spacer', 1)], { needs_fit_check: true });

    assert.equal((await getOrder(plain)).fit_check, 'not needed');
    assert.equal((await getOrder(checked)).fit_check, 'waiting for photo');
  });

  test('keeps the time and the words of an off-road agreement', async () => {
    const number = await createOrder([makeItem('spacer', 1)], {
      agreement_version: 'v1',
      agreement_text: 'Off-road use only.',
    });
    const order = await getOrder(number);

    assert.equal(order.agreement_text, 'Off-road use only.');
    assert.ok(order.agreed_at);
  });
});

describe('payment', () => {
  test('counts only the first time Stripe tells us', async () => {
    const number = await createOrder([makeItem('spacer', 1)]);

    assert.equal(await markPaid(number), true);
    assert.equal(await markPaid(number), false);
    assert.equal((await getOrder(number)).status, 'paid');
  });
});

describe('cancelling', () => {
  test('puts the parts back once, even if it runs twice', async () => {
    const number = await createOrder([makeItem('spacer', 2)]);
    await database.run('select cancel_unpaid_order($1)', [number]);
    await database.run('select cancel_unpaid_order($1)', [number]);

    assert.equal(await database.getStock('spacer'), 3);
    assert.equal((await getOrder(number)).status, 'cancelled');
  });

  test('never touches a paid order', async () => {
    const number = await createOrder([makeItem('spacer', 2)]);
    await markPaid(number);
    await database.run('select cancel_unpaid_order($1)', [number]);

    assert.equal(await database.getStock('spacer'), 1);
    assert.equal((await getOrder(number)).status, 'paid');
  });
});

describe('reports', () => {
  test('sales_report lists paid orders only', async () => {
    const paid = await createOrder([makeItem('spacer', 2)]);
    await createOrder([makeItem('spacer', 1)]);
    await markPaid(paid);

    const rows = await database.run('select * from sales_report');
    assert.equal(rows.length, 1);
    assert.equal(rows[0].order_number, paid);
    assert.equal(Number(rows[0].part_total), 200);
  });

  test('stock_levels counts paid parts as sold, but not returned ones', async () => {
    const kept = await createOrder([makeItem('spacer', 1)]);
    const returned = await createOrder([makeItem('spacer', 1)]);
    await markPaid(kept);
    await markPaid(returned);
    await database.run(`update orders set status = 'returned' where order_number = $1`, [returned]);

    const row = await database.getOne(`select * from stock_levels where sku = 'spacer'`);
    assert.equal(row.sold, 1);
    assert.equal(row.in_stock, 1);
  });
});
