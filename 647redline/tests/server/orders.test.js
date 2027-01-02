// What a customer can do after buying:
// /api/order-status, /api/fit-photo, /api/add-review and /api/reviews

import assert from 'node:assert/strict';
import { after, before, beforeEach, describe, test } from 'node:test';
import { addPart, COLOURS, makeCheckout } from '../helpers/test-data.js';
import { TestShop } from '../helpers/test-shop.js';

const ORDER = '647-1001';
const LOOKUP = { orderNumber: ORDER, email: 'sam@example.com' };
let shop;

before(async () => {
  addPart({ id: 'test-module', needsFitCheck: true, optionGroups: [COLOURS] });
  shop = await TestShop.open();
});

after(() => shop.close());

beforeEach(async () => {
  await shop.reset();
  await shop.database.setStock('test-module--red', 3);
  const items = [{ sku: 'test-module--red', quantity: 2 }];
  await shop.send('checkout', makeCheckout({ items }));
});

function setStatus(status) {
  return shop.database.run('update orders set status = $1', [status]);
}

describe('order status', () => {
  test('shows the order to its owner', async () => {
    const { answer } = await shop.send('order-status', { ...LOOKUP, email: 'SAM@example.com' });

    assert.deepEqual(answer, {
      orderNumber: ORDER,
      status: 'waiting for payment',
      needsFitPhoto: false,
      trackingLink: '',
      items: [
        { productId: 'test-module', name: 'Test part', optionText: 'Colour: Red', quantity: 2 },
      ],
    });
  });

  test('asks for the fit photo only after payment', async () => {
    await shop.payFor(ORDER);
    const { answer } = await shop.send('order-status', LOOKUP);
    assert.equal(answer.needsFitPhoto, true);
  });

  test('another email cannot see it', async () => {
    const { status } = await shop.send('order-status', { ...LOOKUP, email: 'other@example.com' });
    assert.equal(status, 400);
  });
});

describe('fit photo', () => {
  function makeForm(type = 'image/jpeg', size = 1000) {
    const form = new FormData();
    form.append('orderNumber', ORDER);
    form.append('email', LOOKUP.email);
    form.append('photo', new File([new Uint8Array(size)], 'dash', { type }));
    return form;
  }

  test('saves the photo and tells the shop', async () => {
    await shop.payFor(ORDER);
    shop.resend.reset();
    const { status } = await shop.send('fit-photo', makeForm());
    const order = await shop.getOrder(ORDER);

    assert.equal(status, 200);
    assert.equal(order.fit_check, 'photo received');
    assert.deepEqual(shop.supabase.photos, [`customer-photos/${order.fit_photo}`]);
    assert.match(shop.resend.emails[0].subject, /Fit photo for 647-1001/);
  });

  test('refuses it before payment', async () => {
    const { status } = await shop.send('fit-photo', makeForm());
    assert.equal(status, 400);
  });

  test('refuses files that are not photos, or too big', async () => {
    await shop.payFor(ORDER);
    const wrongType = await shop.send('fit-photo', makeForm('application/pdf'));
    const tooBig = await shop.send('fit-photo', makeForm('image/jpeg', 5 * 1024 * 1024 + 1));

    assert.match(wrongType.answer.error, /JPG, PNG or WebP/);
    assert.match(tooBig.answer.error, /over 5 MB/);
    assert.equal(shop.supabase.photos.length, 0);
  });
});

describe('reviews', () => {
  const review = {
    ...LOOKUP,
    productId: 'test-module',
    stars: 5,
    name: 'Sam',
    car: '',
    comment: 'Great.',
  };

  test('stay hidden until you approve them', async () => {
    await setStatus('delivered');
    await shop.send('add-review', review);

    const before = await shop.send('reviews', { productId: 'test-module' });
    await shop.database.run('update reviews set approved = true');
    const after = await shop.send('reviews', { productId: 'test-module' });

    assert.deepEqual(before.answer.reviews, []);
    assert.deepEqual(after.answer.reviews, [{ name: 'Sam', car: '', stars: 5, comment: 'Great.' }]);
  });

  test('one for each part in an order', async () => {
    await setStatus('shipped');
    const first = await shop.send('add-review', review);
    const second = await shop.send('add-review', review);

    assert.equal(first.status, 200);
    assert.match(second.answer.error, /already reviewed/);
  });

  test('only after the part ships', async () => {
    await setStatus('paid');
    assert.equal((await shop.send('add-review', review)).status, 400);
  });

  test('only for a part that was in the order', async () => {
    await setStatus('delivered');
    const { status } = await shop.send('add-review', { ...review, productId: 'plenum-spacer' });
    assert.equal(status, 400);
  });

  for (const stars of [0, 6, 4.5, '5']) {
    test(`refuses ${JSON.stringify(stars)} stars`, async () => {
      await setStatus('delivered');
      assert.equal((await shop.send('add-review', { ...review, stars })).status, 400);
    });
  }
});
