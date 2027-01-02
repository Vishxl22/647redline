// GARAGE
// Customers' cars, mods and photos in Supabase.
// Every function takes the customer's id and only finds that customer's own cars.

import { connect, deletePhotos, getData, getPhotoLinks, savePhoto } from './database.js';
import { CustomerError } from './replies.js';

const MOST_CARS = 10;
const MOST_MODS = 40;
const MOST_PHOTOS = 6;

const byId = (a, b) => a.id - b.id;

// Turns rows from the database into what the website uses.
function makeCar(row, photoLinks) {
  return {
    id: row.id,
    model: row.model,
    year: row.year,
    engine: row.engine,
    nickname: row.nickname,
    description: row.description,
    dynoHp: row.dyno_hp,
    photos: row.car_photos
      .sort(byId)
      .map((item) => ({ id: item.id, link: photoLinks[item.photo] ?? '' })),
    mods: row.car_mods.sort(byId).map((mod) => ({
      id: mod.id,
      kind: mod.kind,
      brand: mod.brand,
      name: mod.part_name,
      low: mod.estimated_hp_low,
      high: mod.estimated_hp_high,
      source: mod.estimate_source,
    })),
  };
}

// Returns { cars: [...] }. Every garage request answers with this, so the page is up to date.
export async function getGarage(env, customerId) {
  const rows = getData(
    await connect(env)
      .from('cars')
      .select('*, car_photos(*), car_mods(*)')
      .eq('customer_id', customerId)
      .order('id'),
  );
  const paths = rows.flatMap((row) => row.car_photos.map((item) => item.photo));
  const photoLinks = await getPhotoLinks(env, paths);

  return { cars: rows.map((row) => makeCar(row, photoLinks)) };
}

// Stops with an error when the car belongs to someone else.
async function findCar(env, customerId, carId) {
  const car = getData(
    await connect(env)
      .from('cars')
      .select('*, car_photos(*), car_mods(*)')
      .eq('id', carId)
      .eq('customer_id', customerId)
      .maybeSingle(),
  );

  if (!car) {
    throw new CustomerError('We could not find that car in your garage.');
  }

  return car;
}

// ----- Cars -----

export async function addCar(env, customerId, car) {
  const { cars } = await getGarage(env, customerId);

  if (cars.length >= MOST_CARS) {
    throw new CustomerError(`A garage holds up to ${MOST_CARS} cars.`);
  }

  getData(
    await connect(env)
      .from('cars')
      .insert({ ...car, customer_id: customerId }),
  );
}

export async function changeCar(env, customerId, carId, car) {
  await findCar(env, customerId, carId);
  getData(
    await connect(env).from('cars').update(car).eq('id', carId).eq('customer_id', customerId),
  );
}

export async function deleteCar(env, customerId, carId) {
  const car = await findCar(env, customerId, carId);

  await deletePhotos(
    env,
    car.car_photos.map((item) => item.photo),
  );
  getData(await connect(env).from('cars').delete().eq('id', carId).eq('customer_id', customerId));
}

// ----- Mods -----

export async function addMod(env, customerId, carId, mod) {
  const car = await findCar(env, customerId, carId);

  if (car.car_mods.length >= MOST_MODS) {
    throw new CustomerError(`A car holds up to ${MOST_MODS} mods.`);
  }

  const { error } = await connect(env)
    .from('car_mods')
    .insert({ ...mod, car_id: carId });

  if (error?.code === '23505') {
    throw new CustomerError('This car already has one of those. Remove the old one first.');
  }
  getData({ error });
}

export async function deleteMod(env, customerId, carId, modId) {
  await findCar(env, customerId, carId);
  getData(await connect(env).from('car_mods').delete().eq('id', modId).eq('car_id', carId));
}

// ----- Photos -----

export async function addCarPhoto(env, customerId, carId, photo) {
  const car = await findCar(env, customerId, carId);

  if (car.car_photos.length >= MOST_PHOTOS) {
    throw new CustomerError(`A car holds up to ${MOST_PHOTOS} photos.`);
  }

  const path = await savePhoto(env, `cars/${customerId}`, photo);
  getData(await connect(env).from('car_photos').insert({ car_id: carId, photo: path }));
}

export async function deleteCarPhoto(env, customerId, carId, photoId) {
  const car = await findCar(env, customerId, carId);
  const photo = car.car_photos.find((item) => item.id === photoId);

  if (photo) {
    await deletePhotos(env, [photo.photo]);
    getData(await connect(env).from('car_photos').delete().eq('id', photoId).eq('car_id', carId));
  }
}
