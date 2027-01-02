// My Garage and the page of one car, used like a customer would.

import assert from 'node:assert/strict';
import { after, before, beforeEach, describe, test } from 'node:test';
import { openPage } from '../helpers/test-page.js';
import { changeSettings } from '../helpers/test-settings.js';
import { TestShop } from '../helpers/test-shop.js';

let shop;

before(async () => {
  shop = await TestShop.open();
});

after(() => shop.close());
beforeEach(async () => {
  await shop.reset();
  await shop.signUp();
});

async function openCar(changes) {
  const car = await shop.addCar(changes);
  const page = await openPage(`car.html?id=${car.id}`);
  await page.waitUntilShown('#car-power h2');
  return page;
}

function addMod(page, { kind, brand = 'Another brand', name }) {
  page.choose('#mod-kind', kind);
  page.type('#mod-brand', brand);
  if (name) {
    page.type('#mod-name', name);
  }
  page.click('#add-mod-button');
}

test('a visitor is sent to the login page', async () => {
  shop.cookies.empty();
  for (const address of ['garage.html', 'car.html?id=1']) {
    const page = await openPage(address);
    await page.waitFor(() => page.address === 'account.html', 'the login page');
  }
});

test('adding a car opens its page', async () => {
  const page = await openPage('garage.html');
  await page.waitUntilShown('#garage-car-form');
  assert.match(page.text('#garage-intro'), /empty/);

  page.choose('#garage-model', '350Z');
  page.choose('#garage-year', '2005');
  page.type('#nickname', 'Zed <b>');
  page.click('#save-car-button');
  await page.waitFor(() => page.address.startsWith('car.html?id='), 'the new car');

  const car = await openPage(page.address);
  await car.waitForText('h1', 'Zed <b>'); // shown as text, never run as HTML
  const garage = await openPage('garage.html');
  await garage.waitForText('#car-list', 'Zed <b>');
  assert.match(garage.text('.car-power'), /wheel hp, estimated/);
});

test('a car that is not yours says so', async () => {
  const page = await openPage('car.html?id=999');
  await page.waitForText('h1', 'Car not found');
});

test('"Shop for this car" picks the car for the store', async () => {
  const page = await openCar();
  page.click('#shop-button');
  assert.equal(page.address, 'index.html#parts');
  assert.equal(JSON.parse(localStorage.getItem('redline-car')).model, '350Z');
});

test('a car without photos shows the default picture of its model', async () => {
  const page = await openCar({ model: 'G35 sedan', year: 2005 });
  assert.match(page.find('#car-photo img').getAttribute('src'), /g35-sedan-2003\.jpg$/);
  assert.match(page.text('main'), /This is a default picture/);
});

test('deleting a car goes back to the garage', async () => {
  const page = await openCar();
  page.click('#delete-car');
  await page.waitFor(() => page.address === 'garage.html', 'the garage');
  assert.deepEqual(await shop.database.run('select * from cars'), []);
});

describe('mods', () => {
  test('the published numbers are filled in, and a changed number becomes a guess', async () => {
    const page = await openCar();
    page.choose('#mod-kind', 'tune');
    assert.ok(Number(page.find('#mod-high').value) > 0);
    assert.equal(page.find('#mod-source').value, 'our estimate');

    page.type('#mod-high', '99');
    assert.equal(page.find('#mod-source').value, 'owner guess');
  });

  test('a mod moves from the parts to add to the car, and back', async () => {
    const page = await openCar();
    const before = page.text('.power-now');
    assert.ok(page.isShown('[data-upgrade][value="tune"]'));

    addMod(page, { kind: 'tune' });
    await page.waitForText('#car-mods', 'Another brand');
    assert.notEqual(page.text('.power-now'), before);
    assert.equal(page.isShown('[data-upgrade][value="tune"]'), false);

    page.click('[data-delete-mod]');
    await page.waitForText('#car-mods', 'No mods yet');
    assert.equal(page.text('.power-now'), before);
  });

  test('CarPlay has no hp to fill in, and shows on the car and its card', async () => {
    const page = await openCar();
    const power = page.text('.power-now');
    page.choose('#mod-kind', 'carplay');
    assert.equal(page.isShown('#mod-hp-row'), false);

    addMod(page, { kind: 'carplay', name: 'Wireless CarPlay' });
    await page.waitForText('.mod-list', 'CarPlay or screen');
    assert.match(page.text('#car-mods'), /Looks, handling and interior/);
    assert.match(page.text('#mod-names'), /Wireless CarPlay/);
    assert.equal(page.text('.power-now'), power);

    const garage = await openPage('garage.html');
    await garage.waitForText('.card', 'Mods: Wireless CarPlay');
  });

  test('power mods and other mods are in their own lists', async () => {
    const page = await openCar();
    addMod(page, { kind: 'tune' });
    await page.waitForText('.mod-list', 'Tune');
    addMod(page, { kind: 'wheels', name: 'Gold wheels' });
    await page.waitForText('#mod-names', 'Tune, Gold wheels');
    assert.equal(page.findAll('.mod-list').length, 2);
  });

  test('something else can be any part, even with 0 hp', async () => {
    const page = await openCar();
    addMod(page, { kind: 'other', name: 'Coilovers' });
    await page.waitForText('.mod-list', 'No hp added');
  });
});

describe('add more power', () => {
  test('ticking parts adds up the power and the price', async () => {
    const page = await openCar();
    assert.match(page.text('#upgrade-total'), /Tick a part/);
    assert.equal(page.isShown('.next-line'), false);

    page.click('[data-upgrade][value="spacer"]');
    const one = page.text('.estimate-total');
    assert.ok(page.isShown('.next-line'));
    page.click('[data-upgrade][value="cat-back"]');
    const two = page.text('.estimate-total');

    assert.match(one, /^\+\d+ to \d+ hp for \$[\d,.]+ CAD$/);
    assert.notEqual(one, two);
    assert.match(page.text('#upgrade-total'), /for each hp/);
  });

  test('a tune has no price: people message us, and the total says it is not included', async () => {
    const page = await openCar();
    page.click('[data-upgrade][value="tune"]');
    assert.match(page.text('#upgrade-total'), /Ask us for the price of the tune/);

    page.click('[data-upgrade][value="spacer"]');
    assert.match(page.text('.estimate-total'), /CAD, plus the price of the tune$/);
    assert.match(page.text('#upgrade-total'), /Without the tune, that is about/);

    const link = page.find('.upgrade-list a[href^="contact.html"]').getAttribute('href');
    const contact = await openPage(link);
    assert.match(contact.find('#message').value, /I have a 2005 350Z .*Tune/);
  });

  test('parts we do not sell say so, and off-road parts stay out', async () => {
    const page = await openCar();
    assert.match(page.text('.upgrade-list'), /Not sold by us/);
    assert.equal(page.isShown('[data-upgrade][value="test-pipes"]'), false);
  });

  test('the slider and Play move the numbers', async () => {
    const page = await openCar();
    const atTop = page.text('#car-now-hp');
    page.type('#car-slider', '4000');
    assert.notEqual(page.text('#car-now-hp'), atTop);

    page.click('#car-play');
    page.playFor(10);
    assert.equal(page.text('#car-now-hp'), atTop);
  });

  test('a dyno number replaces the estimate', async () => {
    const page = await openCar({ dynoHp: '251' });
    assert.match(page.text('.power-now'), /251 wheel hp, from your dyno sheet/);
  });

  test('an engine without numbers still opens', async () => {
    const page = await openCar({ model: 'Q50', year: 2018, engine: 'VR30DDTT' });
    assert.match(page.text('#car-power'), /do not have a power chart/);
    assert.equal(page.isShown('#car-play'), false);
  });
});

describe('photos', () => {
  test('a photo is drawn again and made smaller before it is sent', async () => {
    const page = await openCar({ model: 'G35 sedan' });
    assert.match(page.text('#car-photos'), /default picture/);

    page.addPhoto('#car-photo-file', { size: 9 * 1024 * 1024 }); // over the limit, until it is shrunk
    await page.waitUntilShown('#delete-photo');
    assert.equal(shop.supabase.photos.length, 1);
    assert.match(shop.supabase.photos[0], /\.jpg$/);

    page.click('#delete-photo');
    await page.waitForText('#car-photos', 'default picture');
    assert.deepEqual(shop.supabase.photos, []);
  });

  test('a file that is not a picture shows a message', async () => {
    const page = await openCar();
    page.addPhoto('#car-photo-file', { name: 'notes.txt', type: 'text/plain' });
    await page.waitForText('#photo-message', 'could not open that photo');
  });
});

test('demo mode has a garage too, without the server', async () => {
  changeSettings({ demoMode: true });
  shop.cookies.empty();
  const account = await openPage('account.html', { keepStorage: false });
  account.type('#log-in-email', 'sam@example.com');
  account.type('#log-in-password', 'secret words');
  account.click('#log-in-form [type="submit"]');
  await account.waitFor(() => account.address === 'garage.html', 'the garage');
  assert.doesNotMatch(JSON.stringify({ ...localStorage }), /secret words/);

  const page = await openPage('car.html?id=1');
  await page.waitForText('h1', 'Example car');
  addMod(page, { kind: 'tune' });
  await page.waitForText('.mod-list', 'Tune');
  page.addPhoto('#car-photo-file');
  await page.waitUntilShown('#delete-photo');

  assert.deepEqual(await shop.database.run('select * from cars'), []);
});
