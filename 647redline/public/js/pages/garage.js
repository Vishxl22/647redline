// My Garage: every car of the customer, and the form to add one.

import { getGarage, saveGarageCar } from '../api.js';
import { carCardHtml } from '../garage/car-card.js';
import { showCarForm } from '../garage/car-form.js';
import { getElement } from '../helpers.js';
import { showLayout } from '../layout.js';
import { goToPage } from '../navigation.js';
import { setLoggedIn } from '../storage.js';

function showCars({ cars }) {
  getElement('garage-intro').textContent =
    cars.length > 0
      ? 'Open a car to see its power, its mods and what you could add next.'
      : 'Your garage is empty. Add your first car below.';
  getElement('car-list').innerHTML = cars.map(carCardHtml).join('');
}

async function startPage() {
  showLayout();

  try {
    showCars(await getGarage());
  } catch (error) {
    if (error.needsLogin) {
      setLoggedIn(false);
      goToPage('account.html');
      return;
    }
    getElement('garage-intro').textContent = error.message;
    return;
  }

  getElement('add-car').hidden = false;
  showCarForm(getElement('car-form-box'), null, async (car) => {
    const { cars } = await saveGarageCar(car);
    goToPage(`car.html?id=${cars[cars.length - 1].id}`); // the new car is the last one
  });
}

startPage();
