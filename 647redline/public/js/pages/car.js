// One car in the garage. This file puts the page together.
// The pieces each have their own file in js/garage.

import { deleteGarageCar, getGarage, saveGarageCar } from '../api.js';
import { getCarName } from '../garage/car-card.js';
import { showCarForm } from '../garage/car-form.js';
import { showCarMods } from '../garage/car-mods.js';
import { showCarPhotos } from '../garage/car-photos.js';
import { showCarPower } from '../garage/car-power.js';
import { modNamesText } from '../garage/mod-names.js';
import { describeCar, escapeHtml, getElement, runWithButton } from '../helpers.js';
import { showLayout } from '../layout.js';
import { getFromAddress, goToPage } from '../navigation.js';
import { settings } from '../settings.js';
import { saveCar, setLoggedIn } from '../storage.js';

const carId = Number(getFromAddress('id'));

function pageHtml(car) {
  return `
    <section class="band product-top">
      <div id="car-photos"></div>
      <div>
        <a class="back-link" href="garage.html">My garage</a>
        <h1>${escapeHtml(getCarName(car))}</h1>
        <p class="lead">${escapeHtml(describeCar(car))}</p>
        <p class="car-description">${escapeHtml(car.description)}</p>
        <p id="mod-names"><b>Mods:</b> ${escapeHtml(modNamesText(car.mods, 40))}. <a href="#car-mods">See or add mods</a></p>
        <p><button type="button" id="shop-button">Shop for this car</button></p>
        <details>
          <summary>Change details</summary>
          <div id="car-form-box"></div>
        </details>
        <details>
          <summary>Delete this car</summary>
          <p>This deletes the car with its mods and photos. You cannot undo it.</p>
          <button type="button" id="delete-car">Delete this car</button>
          <p class="message" id="delete-message" role="status"></p>
        </details>
      </div>
    </section>
    <section class="band sheet" id="car-power"></section>
    <section class="band" id="car-mods"></section>`;
}

function showCar(garage) {
  const car = garage.cars.find((item) => item.id === carId);

  if (!car) {
    getElement('car-page').innerHTML =
      '<section class="band"><h1>Car not found</h1><a class="button" href="garage.html">My garage</a></section>';
    return;
  }

  document.title = `${getCarName(car)} | ${settings.shopName}`;
  getElement('car-page').innerHTML = pageHtml(car);

  // Each piece calls showCar again with the new garage after a change.
  showCarPhotos(getElement('car-photos'), car, showCar);
  showCarPower(getElement('car-power'), car);
  showCarMods(getElement('car-mods'), car, showCar);
  showCarForm(getElement('car-form-box'), car, async (changes) =>
    showCar(await saveGarageCar({ ...changes, id: car.id })),
  );

  getElement('shop-button').addEventListener('click', () => {
    saveCar({ model: car.model, year: car.year, engine: car.engine });
    goToPage('index.html#parts');
  });

  getElement('delete-car').addEventListener('click', () => {
    runWithButton(getElement('delete-car'), getElement('delete-message'), async () => {
      await deleteGarageCar(car.id);
      goToPage('garage.html');
    });
  });
}

async function startPage() {
  showLayout();

  try {
    showCar(await getGarage());
  } catch (error) {
    if (error.needsLogin) {
      setLoggedIn(false);
      goToPage('account.html');
      return;
    }
    getElement('car-page').innerHTML = `<p class="band">${escapeHtml(error.message)}</p>`;
  }
}

startPage();
