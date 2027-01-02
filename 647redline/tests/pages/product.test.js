// Product page. Uses made-up parts. The real parts are tested in the parts folder.

import assert from 'node:assert/strict';
import { after, before, beforeEach, describe, test } from 'node:test';
import { addPart, COLOURS } from '../helpers/test-data.js';
import { openPage } from '../helpers/test-page.js';
import { changeSettings } from '../helpers/test-settings.js';
import { TestShop } from '../helpers/test-shop.js';

let shop;

before(async () => {
  addPart({
    id: 'test-hose',
    name: 'Test hose',
    optionGroups: [COLOURS],
    photos: [
      { file: 'media/one.jpg', label: 'One', points: [] },
      { file: 'media/two.jpg', label: 'Two', points: [{ x: 1, y: 2, title: 'Dot', text: 'Hi.' }] },
    ],
  });
  addPart({
    id: 'test-full',
    beforeAfter: { before: 'media/b.jpg', after: 'media/a.jpg', label: 'dash' },
    dyno: { file: '/media/dyno/sample-run.csv', sample: false, sound: '' },
    sounds: [
      { title: 'Stock', file: 'media/1.mp3' },
      { title: 'Loud', file: 'media/2.mp3' },
    ],
  });
  addPart({ id: 'test-empty', sounds: [{ title: 'Stock', file: '' }] });
  shop = await TestShop.open();
});

after(() => shop.close());

beforeEach(async () => {
  await shop.reset();
  await shop.database.setStock('test-hose--red', 2);
});

async function openPart(id) {
  const page = await openPage(`product.html?id=${id}`, { keepStorage: false });
  await page.waitUntilShown('#stock-text');
  return page;
}

test('an unknown part says so', async () => {
  const page = await openPage('product.html?id=nothing');
  assert.match(page.text('#product-page'), /Part not found/);
});

describe('buying', () => {
  let page;

  beforeEach(async () => {
    page = await openPart('test-hose');
  });

  test('adds the chosen colour to the cart', () => {
    page.click('#add-button');
    assert.match(page.text('#buy-message'), /Added/);
    assert.equal(page.text('#cart-count'), '1');
    assert.match(localStorage.getItem('redline-cart'), /test-hose--red/);
  });

  test('stops at the number in stock, counting the cart', () => {
    page.type('#quantity', 2);
    page.click('#add-button');
    page.type('#quantity', 1);
    page.click('#add-button');

    assert.match(page.text('#buy-message'), /We only have 2/);
    assert.equal(page.text('#cart-count'), '2');
  });

  for (const quantity of ['0', '-1', '1.5', '']) {
    test(`refuses a quantity of "${quantity}"`, () => {
      page.type('#quantity', quantity);
      page.click('#add-button');
      assert.equal(page.text('#cart-count'), '0');
    });
  }

  test('a sold-out colour offers an email instead', async () => {
    page.click('input[value="black"]');
    assert.equal(page.text('#stock-text'), 'Sold out');
    assert.equal(page.isShown('#add-button'), false);

    page.type('#alert-email', 'sam@example.com');
    page.click('#alert-button');
    await page.waitForText('#buy-message', 'You are on the list');

    const [alert] = await shop.database.run('select * from stock_alerts');
    assert.equal(alert.sku, 'test-hose--black');
  });
});

describe('photos', () => {
  test('a small photo opens the big one, and a dot shows its note', async () => {
    const page = await openPart('test-hose');
    page.click('[data-photo="1"]');
    assert.match(page.find('#big-photo img').src, /two\.jpg$/);

    page.click('.photo-point');
    assert.equal(page.text('#point-note'), 'Dot Hi.');
  });

  test('picking a colour shows its photo', async () => {
    const page = await openPart('test-hose');
    page.click('input[value="black"]');
    page.click('input[value="red"]');
    assert.match(page.find('#big-photo img').src, /test-red\.jpg$/);
  });
});

describe('extras', () => {
  test('stay hidden when a part has none', async () => {
    const page = await openPart('test-hose');
    for (const section of ['before-after', 'dyno', 'estimate', 'sounds', 'reviews']) {
      assert.equal(page.isShown(`#${section}-section`), false, section);
    }
  });

  test('empty boxes show only while you are still adding files', async () => {
    let page = await openPart('test-empty');
    assert.equal(page.isShown('#sounds-section'), false);

    changeSettings({ showEmptySlots: true });
    page = await openPart('test-empty');
    assert.match(page.text('#sounds-section'), /Sound clip needed/);
  });

  test('the before and after slider moves', async () => {
    const page = await openPart('test-full');
    page.type('#compare-slider', 30);
    assert.equal(page.find('#compare').style.getPropertyValue('--split'), '30%');
  });

  test('only one sound plays at a time', async () => {
    const page = await openPart('test-full');
    const [first, second] = page.findAll('#sounds-section audio');
    first.play();
    second.play();
    assert.equal(first.paused, true);
    assert.equal(second.paused, false);
  });

  test('approved reviews show, and cannot add code to the page', async () => {
    await shop.database.run(
      `insert into orders (order_number, name, email, phone, street, city, province, postal_code,
         car, shipping_name, shipping_price)
       values ('647-1', 'a', 'a', 'a', 'a', 'a', 'ON', 'a', 'a', 'a', 1)`,
    );
    await shop.database.run(
      `insert into reviews (approved, order_number, product_id, stars, name, comment)
       values (true, '647-1', 'test-hose', 4, 'Sam', '<b id="bad">Great</b>')`,
    );
    const page = await openPart('test-hose');
    await page.waitUntilShown('#reviews-section');

    assert.match(page.text('.stars'), /★★★★☆/);
    assert.match(page.text('#reviews-section'), /<b id="bad">Great<\/b>/);
    assert.equal(page.isShown('#bad'), false);
  });
});

describe('dyno chart', () => {
  let page;

  beforeEach(async () => {
    page = await openPart('test-full');
    await page.waitUntilShown('#dyno-section');
  });

  test('the slider moves the numbers', () => {
    const before = Number(page.text('#power-now'));
    page.type('#rpm-slider', page.find('#rpm-slider').max);
    assert.ok(Number(page.text('#power-now')) > before);
  });

  test('Play runs to the end and stops', () => {
    page.click('#dyno-play');
    assert.equal(page.text('#dyno-play'), 'Pause');

    page.playFor(60);
    assert.equal(page.text('#dyno-play'), 'Play');
    assert.equal(page.find('#rpm-slider').value, page.find('#rpm-slider').max);
  });

  test('the "before" lines can be hidden', () => {
    page.click('#show-before');
    assert.equal(page.find('#before-lines').style.display, 'none');
  });
});
