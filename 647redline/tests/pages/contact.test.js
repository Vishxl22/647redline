// Contact page

import assert from 'node:assert/strict';
import { after, before, beforeEach, test } from 'node:test';
import { addPart } from '../helpers/test-data.js';
import { openPage } from '../helpers/test-page.js';
import { changeSettings } from '../helpers/test-settings.js';
import { TestShop } from '../helpers/test-shop.js';

let shop;

before(async () => {
  addPart({ id: 'test-part', name: 'Test part' });
  shop = await TestShop.open();
});

after(() => shop.close());
beforeEach(() => shop.reset());

function fillForm(page) {
  page.type('#name', 'Sam');
  page.type('#email', 'sam@example.com');
  page.type('#message', 'Hello');
}

test('a link can pick the topic and the part', async () => {
  const page = await openPage('contact.html?topic=labour&part=test-part');
  assert.equal(page.find('#topic').value, 'labour');
  assert.equal(page.find('#part').value, 'Test part');
});

test('a link can start the message', async () => {
  const page = await openPage('contact.html?topic=part&note=I%20want%20a%20tune.');
  assert.equal(page.find('#message').value, 'I want a tune.');
});

test('each topic shows only its own boxes', async () => {
  const page = await openPage('contact.html');
  assert.equal(page.isShown('#order-number'), false);

  page.choose('#topic', 'return');
  assert.ok(page.isShown('#order-number'));
  assert.ok(page.find('#order-number').required);

  page.choose('#topic', 'us-quote');
  assert.ok(page.isShown('#us-address'));
  assert.equal(page.isShown('#order-number'), false);
});

test('sends the message and empties the form', async () => {
  const page = await openPage('contact.html');
  fillForm(page);
  page.click('#send-button');
  await page.waitForText('#contact-message', 'Sent. We will reply by email.');

  const [message] = await shop.database.run('select * from messages');
  assert.equal(message.message, 'Hello');
  assert.equal(page.find('#message').value, '');
});

test('a warranty claim needs a photo, and sends it', async () => {
  const page = await openPage('contact.html?topic=warranty');
  fillForm(page);
  page.type('#order-number', '647-1001');
  assert.equal(page.find('#contact-form').checkValidity(), false);

  page.addPhoto('#photo');
  page.click('#send-button');
  await page.waitForText('#contact-message', 'Sent.');
  assert.equal(shop.supabase.photos.length, 1);
});

test('a photo over 5 MB is refused before sending', async () => {
  const page = await openPage('contact.html');
  fillForm(page);
  page.addPhoto('#photo', { size: 5 * 1024 * 1024 + 1 });
  page.click('#send-button');
  await page.waitForText('#contact-message', 'over 5 MB');
});

test('demo mode says that nothing was sent', async () => {
  changeSettings({ demoMode: true });
  const page = await openPage('contact.html');
  fillForm(page);
  page.click('#send-button');
  await page.waitForText('#contact-message', 'nothing was sent');
  assert.deepEqual(await shop.database.run('select * from messages'), []);
});
