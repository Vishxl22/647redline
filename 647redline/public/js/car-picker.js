// The "Choose your car" form. Used on the home page and product pages.

import { cars } from '../data/cars.js';
import { getCar, saveCar } from './storage.js';
import { escapeHtml, getElement } from './helpers.js';

function getModels() {
  return [...new Set(cars.map((car) => car.model))];
}

function getYears(model) {
  const years = [];

  for (const car of cars.filter((item) => item.model === model)) {
    for (let year = car.from; year <= car.to; year++) {
      years.push(year);
    }
  }

  return years.sort((a, b) => a - b);
}

function getEngines(model, year) {
  const match = cars.find((car) => car.model === model && year >= car.from && year <= car.to);
  return match ? match.engines : [];
}

// Fills a dropdown. If there is only one choice, it is picked for the customer.
function fillDropdown(dropdown, choices, firstLine, selected) {
  const options = choices.map((choice) => `<option>${escapeHtml(choice)}</option>`);

  dropdown.innerHTML = `<option value="">${firstLine}</option>${options.join('')}`;
  dropdown.disabled = choices.length === 0;

  if (choices.includes(selected)) {
    dropdown.value = selected;
  } else if (choices.length === 1) {
    dropdown.value = choices[0];
  }
}

// container: the element to draw in. onChange: runs after a car is saved or cleared.
export function showCarPicker(container, onChange) {
  const savedCar = getCar();

  container.innerHTML = `
    <form class="car-picker" id="car-form">
      <label>Model <select id="car-model" required></select></label>
      <label>Year <select id="car-year" required></select></label>
      <label>Engine <select id="car-engine" required></select></label>
      <button type="submit">Show what fits</button>
      <button type="button" class="link-button" id="car-clear" ${savedCar ? '' : 'hidden'}>Clear car</button>
    </form>
  `;

  const modelDropdown = getElement('car-model');
  const yearDropdown = getElement('car-year');
  const engineDropdown = getElement('car-engine');

  function updateDropdowns(model, year, engine) {
    fillDropdown(modelDropdown, getModels(), 'Model', model);
    fillDropdown(yearDropdown, getYears(modelDropdown.value), 'Year', year);
    fillDropdown(
      engineDropdown,
      getEngines(modelDropdown.value, Number(yearDropdown.value)),
      'Engine',
      engine,
    );
  }

  updateDropdowns(savedCar?.model, savedCar?.year, savedCar?.engine);

  modelDropdown.addEventListener('change', () => updateDropdowns(modelDropdown.value));
  yearDropdown.addEventListener('change', () => {
    updateDropdowns(modelDropdown.value, Number(yearDropdown.value));
  });

  getElement('car-form').addEventListener('submit', (event) => {
    event.preventDefault();
    saveCar({
      model: modelDropdown.value,
      year: Number(yearDropdown.value),
      engine: engineDropdown.value,
    });
    getElement('car-clear').hidden = false;
    onChange();
  });

  getElement('car-clear').addEventListener('click', () => {
    saveCar(null);
    updateDropdowns();
    getElement('car-clear').hidden = true;
    onChange();
  });
}
