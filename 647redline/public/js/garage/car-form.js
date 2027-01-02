// The form with a car's details. Used to add a car and to change one.

import { connectCarDropdowns } from '../car-picker.js';
import { escapeHtml, getElement, runWithButton } from '../helpers.js';

// car is null for a new car. save(car) sends it to the server.
export function showCarForm(container, car, save) {
  container.innerHTML = `
    <form id="garage-car-form">
      <div class="form-row">
        <label>Model <select id="garage-model" required></select></label>
        <label>Year <select id="garage-year" required></select></label>
        <label>Engine <select id="garage-engine" required></select></label>
      </div>
      <label>Nickname (optional) <input id="nickname" maxlength="40" value="${escapeHtml(car?.nickname ?? '')}"></label>
      <label>About this car (optional) <textarea id="description" rows="3" maxlength="1000">${escapeHtml(car?.description ?? '')}</textarea></label>
      <label>Wheel hp from your own dyno sheet (optional)
        <input id="dyno-hp" type="number" min="50" max="2000" step="1" value="${car?.dynoHp ?? ''}">
      </label>
      <p class="small">Use the number with the mods you have on now. Change it when you add or remove parts.</p>
      <button type="submit" id="save-car-button">${car ? 'Save changes' : 'Add to my garage'}</button>
      <p class="message" id="car-form-message" role="status"></p>
    </form>`;

  const dropdowns = connectCarDropdowns(
    getElement('garage-model'),
    getElement('garage-year'),
    getElement('garage-engine'),
    car,
  );

  getElement('garage-car-form').addEventListener('submit', (event) => {
    event.preventDefault();
    runWithButton(getElement('save-car-button'), getElement('car-form-message'), () =>
      save({
        ...dropdowns.getCar(),
        nickname: getElement('nickname').value.trim(),
        description: getElement('description').value.trim(),
        dynoHp: getElement('dyno-hp').value,
      }),
    );
  });
}
