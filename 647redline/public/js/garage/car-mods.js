// The mods on one car, and the form to add one from any brand.

import { styleKinds } from '../../data/mod-kinds.js';
import { addMod, deleteMod } from '../api.js';
import { escapeHtml, getElement, runWithButton } from '../helpers.js';
import { getKnownMods } from '../power-math.js';
import { rangeText } from './car-card.js';
import { getKindName, getModDetails } from './mod-names.js';

// Where a power number can come from.
const SOURCES = {
  'our estimate': 'estimated',
  'dyno sheet': 'from a dyno sheet',
  'maker claim': 'from the maker',
  'owner guess': 'my guess',
};

// ----- The mods on the car -----

function modHtml(mod) {
  const title = getKindName(mod.kind) || mod.name;
  const details = getKindName(mod.kind) ? getModDetails(mod) : mod.brand;
  const power =
    mod.high > 0
      ? `<p class="mod-power"><b>+${rangeText(mod)} hp</b> ${SOURCES[mod.source]}</p>`
      : '';

  return `
    <li class="mod">
      <h3>${escapeHtml(title)}</h3>
      <p>${escapeHtml(details)}</p>
      ${power}
      <button type="button" class="link-button" data-delete-mod="${mod.id}" aria-label="Remove ${escapeHtml(title)}">Remove</button>
    </li>`;
}

function listHtml(mods) {
  if (mods.length === 0) {
    return '<p>No mods yet. Pick the first one below.</p>';
  }

  const powerFirst = [...mods].sort((a, b) => b.high - a.high);
  return `<ul class="mod-list">${powerFirst.map(modHtml).join('')}</ul>`;
}

// ----- The form -----

function choicesHtml(title, kinds) {
  const buttons = kinds.map(
    (kind) => `
      <label class="choice">
        <input type="radio" name="mod-kind" value="${kind.id}">
        <span>${escapeHtml(kind.shortName ?? kind.name)}</span>
      </label>`,
  );

  return `
    <fieldset>
      <legend>${title}</legend>
      <div class="choices">${buttons.join('')}</div>
    </fieldset>`;
}

function formHtml(powerKinds) {
  return `
    <form id="mod-form">
      ${powerKinds.length > 0 ? choicesHtml('Power', powerKinds) : ''}
      ${choicesHtml('Looks, handling and interior', [...styleKinds, { id: 'other', name: 'Something else' }])}

      <div id="mod-details" hidden>
        <div class="columns two">
          <label><span id="mod-name-label"></span> <input id="mod-name" maxlength="100"></label>
          <label>Brand (optional) <input id="mod-brand" maxlength="60"></label>
        </div>
        <div id="mod-power-box">
          <p id="mod-estimate"></p>
          <label class="tick"><input type="checkbox" id="mod-own-power"> <span id="mod-power-label"></span></label>
          <div class="columns two" id="mod-own-box">
            <label>Power it adds, in hp <input id="mod-hp" type="number" min="1" max="1000" step="1"></label>
            <label>Where is that number from?
              <select id="mod-source">
                <option value="dyno sheet">A dyno sheet</option>
                <option value="maker claim">The maker</option>
                <option value="owner guess">My guess</option>
              </select>
            </label>
          </div>
        </div>
        <button type="submit" id="add-mod-button">Add to my car</button>
      </div>
      <p class="message" id="mod-message" role="status"></p>
    </form>`;
}

// onChange(garage) runs after a mod is added or removed.
export function showCarMods(container, car, onChange) {
  // Power mods the car already has are left out, so their power is not counted twice.
  const powerKinds = getKnownMods(car.engine).filter(
    (known) => !car.mods.some((mod) => mod.kind === known.id),
  );

  container.innerHTML = `
    <h2>Mods on this car</h2>
    ${listHtml(car.mods)}
    <p class="message" id="mod-list-message" role="status"></p>
    <h2 class="add-mod-title">Add a mod</h2>
    <p>Pick what you changed.</p>
    ${formHtml(powerKinds)}`;

  const form = getElement('mod-form');
  const ownPowerBox = getElement('mod-own-power');
  const getKindId = () => form.querySelector('[name="mod-kind"]:checked').value;

  function showOwnPower() {
    getElement('mod-own-box').hidden = !ownPowerBox.checked;
    getElement('mod-hp').required = ownPowerBox.checked;
  }

  // Shows only the boxes that matter for the picked kind.
  function showDetails() {
    const kindId = getKindId();
    const isOther = kindId === 'other';
    const powerKind = powerKinds.find((kind) => kind.id === kindId);
    const styleKind = styleKinds.find((kind) => kind.id === kindId);

    getElement('mod-details').hidden = false;
    getElement('mod-name-label').textContent = isOther
      ? 'What is it?'
      : 'Model or details (optional)';
    getElement('mod-name').required = isOther;
    getElement('mod-name').placeholder = styleKind ? `For example: ${styleKind.example}` : '';

    getElement('mod-power-box').hidden = Boolean(styleKind);
    getElement('mod-estimate').textContent = powerKind
      ? `We count this as +${rangeText(powerKind)} hp, estimated.`
      : '';
    getElement('mod-power-label').textContent = powerKind
      ? 'Use my own number instead'
      : 'It adds power';
    ownPowerBox.checked = false;
    showOwnPower();
  }

  // The power to save: the owner's number, our estimate, or none.
  function readPower() {
    const powerKind = powerKinds.find((kind) => kind.id === getKindId());

    if (ownPowerBox.checked) {
      const hp = getElement('mod-hp').value;
      return { low: hp, high: hp, source: getElement('mod-source').value };
    }
    if (powerKind) {
      return { low: powerKind.low, high: powerKind.high, source: 'our estimate' };
    }
    return { low: 0, high: 0, source: 'owner guess' };
  }

  for (const choice of form.querySelectorAll('[name="mod-kind"]')) {
    choice.addEventListener('change', showDetails);
  }
  ownPowerBox.addEventListener('change', showOwnPower);

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    runWithButton(getElement('add-mod-button'), getElement('mod-message'), async () => {
      onChange(
        await addMod(car.id, {
          kind: getKindId(),
          brand: getElement('mod-brand').value.trim(),
          name: getElement('mod-name').value.trim(),
          ...readPower(),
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
