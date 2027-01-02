// Words and pictures of a garage car that more than one page shows.

import { cars } from '../../data/cars.js';
import { describeCar, escapeHtml, photoHtml } from '../helpers.js';
import { getCarPower } from '../power-math.js';

export function getCarName(car) {
  return car.nickname || `${car.year} ${car.model}`;
}

// The default picture of a model, used until the owner adds a photo.
export function getDefaultPicture(car) {
  const match = cars.find(
    (item) => item.model === car.model && car.year >= item.from && car.year <= item.to,
  );
  return match?.picture ?? '';
}

// 'about 280 to 289', or 'about 280' when both ends are the same.
export function rangeText({ low, high }) {
  const from = Math.round(low);
  const to = Math.round(high);

  return from === to ? `${from}` : `${from} to ${to}`;
}

export function powerText(car) {
  const { now, gainNow } = getCarPower(car, []);

  if (car.dynoHp) {
    return `${car.dynoHp} wheel hp, from your dyno sheet`;
  }
  if (now) {
    return `About ${rangeText(now)} wheel hp, estimated`;
  }
  return gainNow.high > 0 ? `+${rangeText(gainNow)} hp from mods, estimated` : '';
}

// 'CarPlay, Coilovers and 2 more'
export function modNamesText(car, most) {
  const names = car.mods.map((mod) => mod.name);
  const extra = names.length - most;

  if (names.length === 0) {
    return 'none yet';
  }
  return extra > 0 ? `${names.slice(0, most).join(', ')} and ${extra} more` : names.join(', ');
}

export function carCardHtml(car) {
  const address = `car.html?id=${car.id}`;
  const picture = car.photos[0]?.link || getDefaultPicture(car);

  return `
    <article class="card">
      <a class="card-photo" href="${address}" aria-label="${escapeHtml(getCarName(car))}">
        ${photoHtml(picture, describeCar(car))}
      </a>
      <div class="card-text">
        <h3><a href="${address}">${escapeHtml(getCarName(car))}</a></h3>
        <p>${escapeHtml(describeCar(car))}</p>
        <p class="car-power">${escapeHtml(powerText(car))}</p>
        <p class="small">Mods: ${escapeHtml(modNamesText(car, 4))}</p>
        <a class="button" href="${address}">Open</a>
      </div>
    </article>`;
}
