// Checks a car or mod from the website before we save it.

import { cars } from '../public/data/cars.js';
import { CustomerError, readText } from './replies.js';

const SOURCES = ['our estimate', 'dyno sheet', 'maker claim', 'owner guess'];
const MOST_HP = 1000;

// Empty is allowed and gives back null.
function readNumber(value, name, lowest, highest) {
  if (value === '' || value === null || value === undefined) {
    return null;
  }

  const number = Number(value);
  if (!Number.isInteger(number) || number < lowest || number > highest) {
    throw new CustomerError(`Please enter a whole number from ${lowest} to ${highest}: ${name}.`);
  }

  return number;
}

export function readId(value) {
  const id = Number(value);

  if (!Number.isSafeInteger(id) || id < 1) {
    throw new CustomerError('We could not find that in your garage.');
  }

  return id;
}

export function readCar(data) {
  const isReal = cars.some(
    (car) =>
      car.model === data.model &&
      data.year >= car.from &&
      data.year <= car.to &&
      car.engines.includes(data.engine),
  );

  if (!isReal || !Number.isInteger(data.year)) {
    throw new CustomerError('Please choose the model, year and engine.');
  }

  return {
    model: data.model,
    year: data.year,
    engine: data.engine,
    nickname: readText(data.nickname, 'nickname', 40, false),
    description: readText(data.description, 'description', 1000, false),
    dyno_hp: readNumber(data.dynoHp, 'dyno result', 50, 2000),
  };
}

export function readMod(data) {
  const low = readNumber(data.low, 'lowest hp', 0, MOST_HP) ?? 0;
  const high = readNumber(data.high, 'highest hp', 0, MOST_HP) ?? low;

  if (high < low) {
    throw new CustomerError('The highest hp cannot be below the lowest.');
  }
  if (!SOURCES.includes(data.source)) {
    throw new CustomerError('Please choose where the hp number comes from.');
  }

  return {
    kind: readText(data.kind, 'kind of part', 30),
    brand: readText(data.brand, 'brand', 60, false),
    part_name: readText(data.name, 'name of the part', 100, data.kind === 'other'),
    estimated_hp_low: low,
    estimated_hp_high: high,
    estimate_source: data.source,
  };
}
