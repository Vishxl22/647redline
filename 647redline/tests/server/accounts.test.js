// Sign up, log in, password links and the profile.

import assert from 'node:assert/strict';
import { after, before, beforeEach, describe, test } from 'node:test';
import { hideServerLog, TestShop } from '../helpers/test-shop.js';

const EMAIL = 'sam@example.com';
const PASSWORD = 'test password';

let shop;

before(async () => {
  shop = await TestShop.open();
});

after(() => shop.close());
beforeEach(() => shop.reset());

function getCustomer() {
  return shop.database.getOne('select * from customers');
}

// The code inside the link we emailed.
function getEmailedCode() {
  return shop.resend.emails.at(-1).text.match(/reset=(\S+)/)[1];
}

describe('signing up', () => {
  test('makes an account and logs in', async () => {
    const { status } = await shop.signUp();
    const profile = await shop.send('profile', {});

    assert.equal(status, 200);
    assert.equal(profile.answer.email, EMAIL);
    assert.equal((await getCustomer()).name, 'Sam Driver');
  });

  test('the password is never saved in our tables', async () => {
    await shop.signUp();
    assert.doesNotMatch(JSON.stringify(await getCustomer()), /test password/);
  });

  test('an email can have only one account', async () => {
    await shop.signUp();
    const { status, answer } = await shop.signUp('SAM@example.com');
    assert.equal(status, 400);
    assert.match(answer.error, /already has an account/);
  });

  test('a flood of new accounts is stopped, and old accounts do not count', async () => {
    const addCustomers = (age) =>
      shop.database.run(
        `insert into customers (id, email, created_at)
         select gen_random_uuid(), 'robot@example.com', now() - interval '${age}'
         from generate_series(1, 50)`,
      );

    await addCustomers('2 hours');
    assert.equal((await shop.signUp()).status, 200);

    await addCustomers('1 minute');
    const { status, answer } = await shop.signUp('another@example.com');
    assert.equal(status, 400);
    assert.match(answer.error, /try again in an hour/);
  });

  test('a short password is refused', async () => {
    const { answer } = await shop.signUp(EMAIL, '1234567');
    assert.match(answer.error, /at least 8/);
    assert.deepEqual(shop.login.people, []);
  });

  test('a very long password is refused', async () => {
    const { answer } = await shop.signUp(EMAIL, 'é'.repeat(40)); // 80 bytes
    assert.match(answer.error, /too long/);
  });

  test('a problem in the database does not leave half an account', async (t) => {
    hideServerLog(t);
    shop.supabase.isBroken = true;
    const { status } = await shop.signUp();
    assert.equal(status, 500);
    assert.deepEqual(shop.login.people, []);
  });
});

describe('logging in', () => {
  beforeEach(async () => {
    await shop.signUp();
    shop.cookies.empty();
  });

  test('works with the right password', async () => {
    await shop.send('log-in', { email: EMAIL, password: PASSWORD });
    assert.equal((await shop.send('profile', {})).status, 200);
  });

  test('a wrong password and an unknown email get the same answer', async () => {
    const wrong = await shop.send('log-in', { email: EMAIL, password: 'nope nope' });
    const unknown = await shop.send('log-in', { email: 'a@example.com', password: PASSWORD });
    assert.equal(wrong.answer.error, 'Wrong email or password.');
    assert.deepEqual(unknown, wrong);
  });

  test('the login cookies are hidden from JavaScript and other websites', async () => {
    const response = await fetch('/api/log-in', {
      method: 'POST',
      body: JSON.stringify({ email: EMAIL, password: PASSWORD }),
    });
    const cookies = response.headers.getSetCookie();

    assert.equal(cookies.length, 2);
    for (const cookie of cookies) {
      assert.match(cookie, /HttpOnly; SameSite=Lax/);
    }
    assert.doesNotMatch(await response.text(), /token/);
  });

  test('Supabase is told the address of the visitor', async () => {
    await shop.sendRaw('log-in', {
      headers: { 'CF-Connecting-IP': '203.0.113.7' },
      body: JSON.stringify({ email: EMAIL, password: PASSWORD }),
    });
    assert.equal(shop.login.visitorAddresses.at(-1), '203.0.113.7');
  });
});

describe('staying logged in', () => {
  beforeEach(() => shop.signUp());

  test('an old login is renewed without asking', async () => {
    const oldCookies = shop.cookies.write();
    shop.login.passAnHour();

    assert.equal((await shop.send('profile', {})).status, 200);
    assert.notEqual(shop.cookies.write(), oldCookies);
    assert.equal((await shop.send('profile', {})).status, 200);
  });

  test('a made-up login is refused', async () => {
    const { status, answer } = await shop.sendRaw('profile', {
      headers: { Cookie: 'redline-access=fake; redline-refresh=fake' },
      body: '{}',
    });
    assert.equal(status, 401);
    assert.match(answer.error, /log in/);
  });

  test('logging out ends it, also for a copy of the cookies', async () => {
    const copy = shop.cookies.write();
    await shop.send('log-out', {});

    assert.equal(shop.cookies.write(), '');
    assert.equal((await shop.send('profile', {})).status, 401);
    const withCopy = await shop.sendRaw('profile', { headers: { Cookie: copy }, body: '{}' });
    assert.equal(withCopy.status, 401);
  });

  test('a problem at Supabase does not log anyone out', async (t) => {
    hideServerLog(t);
    shop.login.isBroken = true;
    assert.equal((await shop.send('profile', {})).status, 500);
    shop.login.isBroken = false;
    assert.equal((await shop.send('profile', {})).status, 200);
  });
});

describe('a forgotten password', () => {
  beforeEach(async () => {
    await shop.signUp();
    shop.cookies.empty();
  });

  test('the emailed link changes the password and logs in', async () => {
    await shop.send('forgot-password', { email: EMAIL });
    assert.equal(shop.resend.emails[0].to[0], EMAIL);

    await shop.send('reset-password', { token: getEmailedCode(), password: 'a new password' });
    assert.equal((await shop.send('profile', {})).status, 200);

    const old = await shop.send('log-in', { email: EMAIL, password: PASSWORD });
    assert.equal(old.status, 400);
  });

  test('a link works only once', async () => {
    await shop.send('forgot-password', { email: EMAIL });
    const token = getEmailedCode();
    await shop.send('reset-password', { token, password: 'a new password' });

    const { status, answer } = await shop.send('reset-password', {
      token,
      password: 'again again',
    });
    assert.equal(status, 400);
    assert.match(answer.error, /already used/);
  });

  test('a new password logs out every other device', async () => {
    await shop.send('log-in', { email: EMAIL, password: PASSWORD });
    const otherDevice = shop.cookies.write();

    await shop.send('forgot-password', { email: EMAIL });
    await shop.send('reset-password', { token: getEmailedCode(), password: 'a new password' });

    const other = await shop.sendRaw('profile', { headers: { Cookie: otherDevice }, body: '{}' });
    assert.equal(other.status, 401);
  });

  test('an unknown email gets the same answer and no email', async () => {
    const unknown = await shop.send('forgot-password', { email: 'nobody@example.com' });
    assert.deepEqual(shop.resend.emails, []);
    assert.deepEqual(unknown, await shop.send('forgot-password', { email: EMAIL }));
  });

  test('asking again right away does not send a second email', async () => {
    await shop.send('forgot-password', { email: EMAIL });
    await shop.send('forgot-password', { email: EMAIL });
    assert.equal(shop.resend.emails.length, 1);
  });

  test('says so when email is not set up yet', async () => {
    shop.keys.RESEND_API_KEY = '';
    const { answer } = await shop.send('forgot-password', { email: EMAIL });
    assert.match(answer.error, /contact us/);
  });
});

describe('the profile', () => {
  const DETAILS = {
    name: 'Sam D',
    phone: '416-555-0100',
    street: '1 Test Street',
    city: 'Toronto',
    province: 'ON',
    postalCode: 'm5v 2t6',
  };

  beforeEach(() => shop.signUp());

  test('saves the delivery details', async () => {
    await shop.send('save-profile', DETAILS);
    const { answer } = await shop.send('profile', {});
    assert.deepEqual(answer, { ...DETAILS, email: EMAIL, postalCode: 'M5V 2T6' });
  });

  test('a made-up province is refused', async () => {
    const { status } = await shop.send('save-profile', { ...DETAILS, province: 'XX' });
    assert.equal(status, 400);
  });
});

describe('deleting an account', () => {
  beforeEach(() => shop.signUp());

  test('needs the right password', async () => {
    const { status } = await shop.send('delete-account', { password: 'wrong one' });
    assert.equal(status, 400);
    assert.ok(await getCustomer());
  });

  test('removes the login, cars and photos', async () => {
    const car = await shop.addCar();
    const form = new FormData();
    form.append('carId', car.id);
    form.append('photo', new File(['x'], 'car.jpg', { type: 'image/jpeg' }));
    await shop.send('add-car-photo', form);
    assert.equal(shop.supabase.photos.length, 1);

    await shop.send('delete-account', { password: PASSWORD });

    assert.deepEqual(shop.login.people, []);
    assert.deepEqual(shop.supabase.photos, []);
    for (const table of ['customers', 'cars', 'car_photos']) {
      assert.deepEqual(await shop.database.run(`select * from ${table}`), []);
    }
  });
});
