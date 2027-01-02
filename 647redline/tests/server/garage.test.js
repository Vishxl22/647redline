// Cars, mods and photos. The most important part: nobody can touch someone else's car.

import assert from 'node:assert/strict';
import { after, before, beforeEach, describe, test } from 'node:test';
import { TestShop } from '../helpers/test-shop.js';

const MOD = {
  kind: 'tune',
  brand: 'Another brand',
  name: 'Tune',
  low: 8,
  high: 13,
  source: 'maker claim',
};

let shop;

before(async () => {
  shop = await TestShop.open();
});

after(() => shop.close());
beforeEach(async () => {
  await shop.reset();
  await shop.signUp();
});

function makePhotoForm(carId, type = 'image/jpeg') {
  const form = new FormData();
  form.append('carId', carId);
  form.append('photo', new File(['x'], 'car.jpg', { type }));
  return form;
}

async function getCars() {
  const { answer } = await shop.send('garage', {});
  return answer.cars;
}

describe('cars', () => {
  test('a new car is in the garage', async () => {
    const car = await shop.addCar({ nickname: 'Zed', dynoHp: '251' });
    assert.equal(car.nickname, 'Zed');
    assert.equal(car.dynoHp, 251);
    assert.deepEqual(car.mods, []);
    assert.deepEqual(await getCars(), [car]);
  });

  test('a car can be changed', async () => {
    const car = await shop.addCar({ dynoHp: '251' });
    await shop.send('save-car', { ...car, nickname: 'New name', dynoHp: '' });

    const cars = await getCars();
    assert.equal(cars.length, 1);
    assert.equal(cars[0].nickname, 'New name');
    assert.equal(cars[0].dynoHp, null);
  });

  test('a car that was never made is refused', async () => {
    for (const change of [{ year: 1999 }, { engine: 'V8' }, { model: 'Supra' }, { year: 2005.5 }]) {
      const { status } = await shop.send('save-car', {
        model: '350Z',
        year: 2005,
        engine: 'VQ35DE',
        ...change,
      });
      assert.equal(status, 400, JSON.stringify(change));
    }
  });

  test('a garage holds 10 cars', async () => {
    for (let count = 0; count < 10; count++) {
      await shop.addCar();
    }
    const { answer } = await shop.send('save-car', { model: '350Z', year: 2005, engine: 'VQ35DE' });
    assert.match(answer.error, /up to 10 cars/);
  });

  test('deleting a car deletes its photos', async () => {
    const car = await shop.addCar();
    await shop.send('add-car-photo', makePhotoForm(car.id));
    await shop.send('delete-car', { carId: car.id });

    assert.deepEqual(await getCars(), []);
    assert.deepEqual(shop.supabase.photos, []);
  });
});

describe('mods', () => {
  let car;

  beforeEach(async () => {
    car = await shop.addCar();
  });

  test('any brand can be added and removed', async () => {
    const added = await shop.send('add-mod', { carId: car.id, ...MOD });
    const [mod] = added.answer.cars[0].mods;
    assert.deepEqual(mod, { id: mod.id, ...MOD });

    await shop.send('delete-mod', { carId: car.id, modId: mod.id });
    assert.deepEqual((await getCars())[0].mods, []);
  });

  test('one power mod of each kind, but any number of other parts', async () => {
    await shop.send('add-mod', { carId: car.id, ...MOD });
    const second = await shop.send('add-mod', { carId: car.id, ...MOD });
    assert.match(second.answer.error, /already has one/);

    for (const kind of ['other', 'lights']) {
      for (const name of ['First', 'Second']) {
        const other = { ...MOD, kind, name, low: 0, high: 0 };
        assert.equal((await shop.send('add-mod', { carId: car.id, ...other })).status, 200);
      }
    }
    assert.equal((await getCars())[0].mods.length, 5);
  });

  test('brand and name can be empty, but "other" needs a name', async () => {
    const empty = { carId: car.id, ...MOD, brand: '', name: '' };
    assert.equal((await shop.send('add-mod', { ...empty, kind: 'wheels' })).status, 200);
    assert.equal((await shop.send('add-mod', { ...empty, kind: 'other' })).status, 400);
  });

  test('hp numbers must make sense', async () => {
    const wrong = [{ low: 20, high: 10 }, { low: -5 }, { high: 5000 }, { low: 'lots' }];
    for (const change of [...wrong, { source: 'a friend' }]) {
      const { status } = await shop.send('add-mod', { carId: car.id, ...MOD, ...change });
      assert.equal(status, 400, JSON.stringify(change));
    }
  });
});

describe('photos', () => {
  test('a photo gets a private link, and can be deleted', async () => {
    const car = await shop.addCar();
    const { answer } = await shop.send('add-car-photo', makePhotoForm(car.id));
    const [photo] = answer.cars[0].photos;
    assert.match(photo.link, /^https:\/\/test\.supabase\.co\/.*token=/);

    await shop.send('delete-car-photo', { carId: car.id, photoId: photo.id });
    assert.deepEqual((await getCars())[0].photos, []);
    assert.deepEqual(shop.supabase.photos, []);
  });

  test('a file that is not a photo is refused', async () => {
    const car = await shop.addCar();
    const { status } = await shop.send('add-car-photo', makePhotoForm(car.id, 'text/html'));
    assert.equal(status, 400);
  });
});

test('a visitor who is not logged in gets nothing', async () => {
  const car = await shop.addCar();
  shop.cookies.empty();

  for (const name of ['garage', 'save-car', 'delete-car', 'add-mod', 'delete-mod']) {
    const { status } = await shop.send(name, { ...car, carId: car.id, modId: 1, ...MOD });
    assert.equal(status, 401, name);
  }
  assert.equal((await shop.send('add-car-photo', makePhotoForm(car.id))).status, 401);
  assert.equal((await shop.send('delete-car-photo', { carId: car.id, photoId: 1 })).status, 401);
});

test('another customer cannot see, change or delete the car', async () => {
  const car = await shop.addCar({ nickname: 'Mine' });
  await shop.send('add-mod', { carId: car.id, ...MOD });
  await shop.send('add-car-photo', makePhotoForm(car.id));
  const [before] = await getCars();
  const mine = shop.cookies.write();

  await shop.signUp('other@example.com');
  const own = await shop.addCar(); // so their own car id is real too
  assert.deepEqual(await getCars(), [own]);

  const ids = { carId: car.id, modId: before.mods[0].id, photoId: before.photos[0].id };
  const tries = [
    ['save-car', { ...car, nickname: 'Stolen' }],
    ['delete-car', ids],
    ['add-mod', { ...ids, ...MOD, kind: 'other' }],
    ['delete-mod', ids],
    ['delete-car-photo', ids],
  ];
  for (const [name, data] of tries) {
    assert.equal((await shop.send(name, data)).status, 400, name);
  }
  assert.equal((await shop.send('add-car-photo', makePhotoForm(car.id))).status, 400);

  // The same mod and photo, asked for through their own car.
  await shop.send('delete-mod', { ...ids, carId: own.id });
  await shop.send('delete-car-photo', { ...ids, carId: own.id });

  const { answer } = await shop.sendRaw('garage', { headers: { Cookie: mine }, body: '{}' });
  assert.deepEqual(answer.cars, [before]);
  assert.equal(shop.supabase.photos.length, 1);
});
