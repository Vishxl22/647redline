// POST /api/contact

import assert from 'node:assert/strict';
import { after, before, beforeEach, test } from 'node:test';
import { hideServerLog, TestShop } from '../helpers/test-shop.js';

let shop;

before(async () => {
  shop = await TestShop.open();
});

after(() => shop.close());
beforeEach(() => shop.reset());

function makeForm(changes = {}) {
  const form = new FormData();
  const boxes = {
    topic: 'part',
    name: 'Sam',
    email: 'sam@example.com',
    message: 'Does it fit?',
    ...changes,
  };

  for (const [name, value] of Object.entries(boxes)) {
    form.append(name, value);
  }
  return form;
}

const PHOTO = new File([new Uint8Array(1000)], 'broken.png', { type: 'image/png' });

function getMessages() {
  return shop.database.run('select * from messages');
}

test('saves the message and emails it to the shop', async () => {
  const { status } = await shop.send('contact', makeForm());
  const [message] = await getMessages();
  const [email] = shop.resend.emails;

  assert.equal(status, 200);
  assert.equal(message.message, 'Does it fit?');
  assert.equal(message.answered, false);
  assert.match(email.text, /Does it fit\?/);
  assert.equal(email.reply_to, 'sam@example.com');
});

test('a robot that fills in the hidden box is ignored', async () => {
  const { status } = await shop.send('contact', makeForm({ website: 'spam.example' }));

  assert.equal(status, 200);
  assert.deepEqual(await getMessages(), []);
  assert.equal(shop.resend.emails.length, 0);
});

test('a warranty claim saves its photo', async () => {
  const claim = makeForm({ topic: 'warranty', orderNumber: '647-1001', photo: PHOTO });
  await shop.send('contact', claim);
  const [message] = await getMessages();

  assert.match(message.photo, /^messages\/.+\.png$/);
  assert.deepEqual(shop.supabase.photos, [`customer-photos/${message.photo}`]);
});

const badMessages = {
  'an unknown topic': { topic: 'spam' },
  'no message': { message: '' },
  'a bad email': { email: 'sam' },
  'a return without an order number': { topic: 'return' },
  'a warranty claim without a photo': { topic: 'warranty', orderNumber: '647-1001' },
  'a US quote without a ZIP code': { topic: 'us-quote', duty: 'Pay on delivery' },
};

for (const [name, changes] of Object.entries(badMessages)) {
  test(`refuses ${name}`, async () => {
    const { status } = await shop.send('contact', makeForm(changes));
    assert.equal(status, 400);
    assert.deepEqual(await getMessages(), []);
  });
}

test('still saves the message when email is not set up', async (t) => {
  hideServerLog(t);
  shop.keys.RESEND_API_KEY = '';
  const { status } = await shop.send('contact', makeForm());

  assert.equal(status, 200);
  assert.equal((await getMessages()).length, 1);
});
