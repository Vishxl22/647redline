// The list of mods on one car, and the form to add one from any brand.

import { addMod, deleteMod } from '../api.js';
import { escapeHtml, getElement, runWithButton } from '../helpers.js';
import { getKnownMods } from '../power-math.js';
import { settings } from '../settings.js';
import { rangeText } from './car-card.js';

const SOURCES = {
  'our estimate': 'Published range',
  'dyno sheet': 'Dyno sheet',
  'maker claim': 'The maker says so',
  'owner guess': 'My guess',
};

function modHtml(mod) {
  const power = mod.high > 0 ? `+${rangeText(mod)} hp` : 'No hp added';

  return `
    <li class="mod-row">
      <div>
        <b>${escapeHtml(mod.name)}</b>
        <span class="small">${escapeHtml(mod.brand)}</span>
      </div>
      <div>${power} <span class="small">${SOURCES[mod.source]}</span></div>
      <button type="button" class="link-button" data-delete-mod="${mod.id}" aria-label="Remove ${escapeHtml(mod.name)}">Remove</button>
    </li>`;
}

// The kinds of mods this car does not have yet, and "Something else".
function kindOptions(car) {
  return getKnownMods(car.engine)
    .filter((known) => !car.mods.some((mod) => mod.kind === known.id))
    .map((known) => `<option value="${known.id}">${escapeHtml(known.name)}</option>`)
    .join('');
}

function formHtml(car) {
  const sources = Object.entries(SOURCES)
    .map(([value, name]) => `<option value="${value}">${name}</option>`)
    .join('');

  return `
    <form id="mod-form">
      <label>Kind of part
        <select id="mod-kind">${kindOptions(car)}<option value="other">Something else</option></select>
      </label>
      <div class="columns two">
        <label>Brand <input id="mod-brand" maxlength="60" list="brands" placeholder="Any brand" required></label>
        <label>Part name <input id="mod-name" maxlength="100" required></label>
      </div>
      <datalist id="brands"><option value="${escapeHtml(settings.shopName)}"></datalist>
      <div class="form-row">
        <label>Where the hp number is from <select id="mod-source">${sources}</select></label>
        <label>Lowest hp <input id="mod-low" type="number" min="0" max="1000" step="1" required></label>
        <label>Highest hp <input id="mod-high" type="number" min="0" max="1000" step="1" required></label>
      </div>
      <p class="small">Parts like wheels or coilovers can be 0 hp.</p>
      <button type="submit" id="add-mod-button">Add this mod</button>
      <p class="message" id="mod-message" role="status"></p>
    </form>`;
}

// onChange(garage) runs after a mod is added or removed.
export function showCarMods(container, car, onChange) {
  container.innerHTML = `
    <h2>Mods on this car</h2>
    ${car.mods.length > 0 ? `<ul class="mod-list">${car.mods.map(modHtml).join('')}</ul>` : '<p>No mods yet. Add the first one below.</p>'}
    <p class="message" id="mod-list-message" role="status"></p>
    <h3>Add a mod</h3>
    ${formHtml(car)}`;

  const kindBox = getElement('mod-kind');
  const sourceBox = getElement('mod-source');
  const lowBox = getElement('mod-low');
  const highBox = getElement('mod-high');

  // Fills in the published numbers for the chosen kind. They can still be changed.
  function fillKnownNumbers() {
    const known = getKnownMods(car.engine).find((mod) => mod.id === kindBox.value);

    getElement('mod-name').value = known?.name ?? '';
    lowBox.value = known?.low ?? 0;
    highBox.value = known?.high ?? 0;
    sourceBox.options[0].disabled = !known;
    sourceBox.value = known ? 'our estimate' : 'owner guess';
  }

  // A changed number is no longer the published one.
  function numberChanged() {
    if (sourceBox.value === 'our estimate') {
      sourceBox.value = 'owner guess';
    }
  }

  fillKnownNumbers();
  kindBox.addEventListener('change', fillKnownNumbers);
  lowBox.addEventListener('input', numberChanged);
  highBox.addEventListener('input', numberChanged);

  getElement('mod-form').addEventListener('submit', (event) => {
    event.preventDefault();
    runWithButton(getElement('add-mod-button'), getElement('mod-message'), async () => {
      if (Number(highBox.value) < Number(lowBox.value)) {
        throw new Error('The highest hp cannot be below the lowest.');
      }

      onChange(
        await addMod(car.id, {
          kind: kindBox.value,
          brand: getElement('mod-brand').value.trim(),
          name: getElement('mod-name').value.trim(),
          low: lowBox.value,
          high: highBox.value,
          source: sourceBox.value,
        }),
      );
    });
  });

  for (const button of container.querySelectorAll('[data-delete-mod]')) {
    button.addEventListener('click', () => {
      runWithButton(button, getElement('mod-list-message'), async () =>
        onChange(await deleteMod(car.id, Number(button.dataset.deleteMod))),
      );
    });
  }
}
