// The mods on one car, and the form to add one from any brand.
// Power mods are on the left. Everything else is on the right and never asks about power.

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

const POWER_TITLE = 'Power';
const STYLE_TITLE = 'Looks, handling and interior';

// Parts that are not in our lists. Both are saved as the kind "other".
const OTHER_POWER = { id: 'other-power', name: 'Another power part' };
const OTHER_STYLE = { id: 'other', name: 'Something else' };

// ----- The mods on the car -----

function modHtml(mod) {
  const title = getKindName(mod.kind) || mod.name;
  const details = getKindName(mod.kind) ? getModDetails(mod) : mod.brand;
  const power = mod.high > 0 ? `<p><b>+${rangeText(mod)} hp</b> ${SOURCES[mod.source]}</p>` : '';

  return `
    <li class="mod">
      <div>
        <h4>${escapeHtml(title)}</h4>
        ${details ? `<p>${escapeHtml(details)}</p>` : ''}
        ${power}
      </div>
      <button type="button" class="link-button" data-delete-mod="${mod.id}" aria-label="Remove ${escapeHtml(title)}">Remove</button>
    </li>`;
}

function listHtml(title, mods) {
  return `
    <div>
      <h3>${title}</h3>
      ${mods.length > 0 ? `<ul class="mod-list">${mods.map(modHtml).join('')}</ul>` : '<p>None yet.</p>'}
    </div>`;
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
      <div class="mod-columns">
        ${choicesHtml(POWER_TITLE, [...powerKinds, OTHER_POWER])}
        ${choicesHtml(STYLE_TITLE, [...styleKinds, OTHER_STYLE])}
      </div>

      <div id="mod-details" hidden>
        <div class="mod-columns">
          <label><span id="mod-name-label"></span> <input id="mod-name" maxlength="100"></label>
          <label>Brand (optional) <input id="mod-brand" maxlength="60"></label>
        </div>
        <div id="mod-power-box">
          <p id="mod-estimate"></p>
          <label class="tick" id="mod-own-label"><input type="checkbox" id="mod-own-power"> Use my own number instead</label>
          <div class="mod-columns" id="mod-own-box">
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
    <div class="mod-columns" id="mods-on-car">
      ${listHtml(
        POWER_TITLE,
        car.mods.filter((mod) => mod.high > 0),
      )}
      ${listHtml(
        STYLE_TITLE,
        car.mods.filter((mod) => mod.high === 0),
      )}
    </div>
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
    const isOther = kindId === OTHER_POWER.id || kindId === OTHER_STYLE.id;
    const powerKind = powerKinds.find((kind) => kind.id === kindId);
    const styleKind = styleKinds.find((kind) => kind.id === kindId);

    getElement('mod-details').hidden = false;
    getElement('mod-name-label').textContent = isOther
      ? 'What is it?'
      : 'Model or details (optional)';
    getElement('mod-name').required = isOther;
    getElement('mod-name').placeholder = styleKind ? `For example: ${styleKind.example}` : '';

    getElement('mod-power-box').hidden = !powerKind && kindId !== OTHER_POWER.id;
    getElement('mod-own-label').hidden = !powerKind;
    getElement('mod-estimate').hidden = !powerKind;
    getElement('mod-estimate').textContent = powerKind
      ? `We count this as +${rangeText(powerKind)} hp, estimated.`
      : '';
    ownPowerBox.checked = kindId === OTHER_POWER.id; // we have no estimate for that one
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
          kind: getKindId() === OTHER_POWER.id ? 'other' : getKindId(),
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
