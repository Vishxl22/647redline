// The list of mods on one car, and the form to add one from any brand.

import { styleKinds } from '../../data/mod-kinds.js';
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

// Power mods show their hp. The others show what kind of part they are.
function aboutHtml(mod) {
  if (mod.high > 0) {
    return `+${rangeText(mod)} hp <span class="small">${SOURCES[mod.source]}</span>`;
  }
  return escapeHtml(styleKinds.find((kind) => kind.id === mod.kind)?.name ?? 'No hp added');
}

function modHtml(mod) {
  return `
    <li class="mod-row">
      <div>
        <b>${escapeHtml(mod.name)}</b>
        <span class="small">${escapeHtml(mod.brand)}</span>
      </div>
      <div>${aboutHtml(mod)}</div>
      <button type="button" class="link-button" data-delete-mod="${mod.id}" aria-label="Remove ${escapeHtml(mod.name)}">Remove</button>
    </li>`;
}

function listHtml(title, mods) {
  return mods.length > 0
    ? `<h3>${title}</h3><ul class="mod-list">${mods.map(modHtml).join('')}</ul>`
    : '';
}

function optionsHtml(kinds) {
  return kinds
    .map((kind) => `<option value="${kind.id}">${escapeHtml(kind.name)}</option>`)
    .join('');
}

// Power mods the car already has are left out, so their power is not counted twice.
function kindOptions(car) {
  const powerKinds = getKnownMods(car.engine).filter(
    (known) => !car.mods.some((mod) => mod.kind === known.id),
  );

  return `
    ${powerKinds.length > 0 ? `<optgroup label="Power">${optionsHtml(powerKinds)}</optgroup>` : ''}
    <optgroup label="Looks, handling and interior">${optionsHtml(styleKinds)}</optgroup>
    <option value="other">Something else</option>`;
}

function formHtml(car) {
  const sources = Object.entries(SOURCES)
    .map(([value, name]) => `<option value="${value}">${name}</option>`)
    .join('');

  return `
    <form id="mod-form">
      <label>Kind of part
        <select id="mod-kind">${kindOptions(car)}</select>
      </label>
      <div class="columns two">
        <label>Brand <input id="mod-brand" maxlength="60" list="brands" placeholder="Any brand" required></label>
        <label>Part name <input id="mod-name" maxlength="100" required></label>
      </div>
      <datalist id="brands"><option value="${escapeHtml(settings.shopName)}"></datalist>
      <div class="form-row" id="mod-hp-row">
        <label>Where the hp number is from <select id="mod-source">${sources}</select></label>
        <label>Lowest hp <input id="mod-low" type="number" min="0" max="1000" step="1" required></label>
        <label>Highest hp <input id="mod-high" type="number" min="0" max="1000" step="1" required></label>
      </div>
      <button type="submit" id="add-mod-button">Add this mod</button>
      <p class="message" id="mod-message" role="status"></p>
    </form>`;
}

// onChange(garage) runs after a mod is added or removed.
export function showCarMods(container, car, onChange) {
  const powerMods = car.mods.filter((mod) => mod.high > 0);
  const otherMods = car.mods.filter((mod) => mod.high === 0);

  container.innerHTML = `
    <h2>Mods on this car</h2>
    ${car.mods.length === 0 ? '<p>No mods yet. Add the first one below.</p>' : ''}
    ${listHtml('Power', powerMods)}
    ${listHtml('Looks, handling and interior', otherMods)}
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

    // A wrap or CarPlay has no hp to fill in.
    getElement('mod-hp-row').hidden = styleKinds.some((kind) => kind.id === kindBox.value);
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
