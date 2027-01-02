// Home page

import assert from 'node:assert/strict';
import { after, before, beforeEach, test } from 'node:test';
import { products } from '../../public/data/products.js';
import { makePart } from '../helpers/test-data.js';
import { openPage } from '../helpers/test-page.js';
import { hideServerLog, TestShop } from '../helpers/test-shop.js';

const ALWAYS = { starts: '2000-01-01', ends: '2999-01-01' };
let shop;
let page;

// Only made-up parts, so this page looks the same whatever you sell.
before(async () => {
  products.splice(
    0,
    products.length,
    makePart({ id: 'z-part', name: 'Z part' }),
    makePart({
      id: 'q-part',
      name: 'Q part',
      category: 'tech',
      sale: { price: 80, ...ALWAYS },
      fits: [{ model: 'Q50', from: 2014, to: 2015, engine: '*', sure: false }],
    }),
    makePart({ id: 'hidden-part', name: 'Hidden part', offRoad: true }),
  );
  shop = await TestShop.open();
});

after(() => shop.close());

beforeEach(async () => {
  await shop.reset();
  await shop.database.setStock('z-part', 2);
  page = await openPage('index.html', { keepStorage: false });
  await page.waitUntilShown('#performance-section');
});

function getNames(list) {
  return page.findAll(`${list} h3`).map((title) => title.textContent);
}

function pickCar(model, year, engine) {
  page.choose('#car-model', model);
  page.choose('#car-year', year);
  page.choose('#car-engine', engine);
  page.click('#car-form button[type="submit"]');
}

test('puts each part in its section', () => {
  assert.deepEqual(getNames('#performance-list'), ['Z part /\u00a0350Z']);
  assert.deepEqual(getNames('#tech-list'), ['Q part /\u00a0Q50']);
  assert.deepEqual(getNames('#sale-list'), ['Q part /\u00a0Q50']);
});

test('shows the stock of each part', () => {
  assert.match(page.text('#performance-list .stock'), /Only 2 left/);
  assert.match(page.text('#tech-list .stock'), /Sold out/);
});

test('picking a car shows only what fits', () => {
  pickCar('350Z', 2005, 'VQ35DE');

  assert.match(page.text('#parts-message'), /Showing parts for your 2005 350Z/);
  assert.match(page.text('#performance-list .fit'), /Fits your/);
  assert.equal(page.isShown('#tech-section'), false);
});

test('a car with no parts yet still sees everything', () => {
  pickCar('370Z', 2010, 'VQ37VHR');

  assert.match(page.text('#parts-message'), /Nothing listed for your 2010 370Z/);
  assert.ok(page.isShown('#tech-section'));
});

test('clearing the car shows everything again', () => {
  pickCar('350Z', 2005, 'VQ35DE');
  page.click('#car-clear');

  assert.ok(page.isShown('#tech-section'));
  assert.equal(page.isShown('#car-clear'), false);
});

test('a year with one engine picks it for the customer', () => {
  page.choose('#car-model', '350Z');
  page.choose('#car-year', 2008);
  assert.equal(page.find('#car-engine').value, 'VQ35HR');
});

test('says so when the server is down', async (t) => {
  hideServerLog(t);
  shop.supabase.isBroken = true;
  page = await openPage('index.html');
  await page.waitForText('#parts-message', 'Something went wrong');
});
