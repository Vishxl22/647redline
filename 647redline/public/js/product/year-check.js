// Helps people pick the right version from the month their car was built.

import { escapeHtml, getElement, photoHtml, showMessage } from '../helpers.js';
import { settings } from '../settings.js';

const MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

// Returns the id of the right choice.
export function pickVersion(check, year, month) {
  const builtMonths = year * 12 + month;
  const cutoffMonths = check.cutoffYear * 12 + check.cutoffMonth;

  return builtMonths < cutoffMonths ? check.beforeChoice : check.afterChoice;
}

export function showYearCheck(product, onPick) {
  const check = product.buildDateCheck;
  const yearOptions = check.years.map((year) => `<option>${year}</option>`).join('');
  const monthOptions = MONTHS.map(
    (month, index) => `<option value="${index + 1}">${month}</option>`,
  ).join('');
  const hasPhoto = check.labelPhoto || settings.showEmptySlots;

  getElement('year-check').innerHTML = `
    <fieldset class="year-check">
      <legend>${escapeHtml(check.question)}</legend>
      <p>Open the driver's door and look for the label on the door frame. It shows the month and year the car was built.</p>
      ${hasPhoto ? `<div class="label-photo">${photoHtml(check.labelPhoto, 'door label with the build date circled')}</div>` : ''}
      <div class="year-row">
        <label>Month <select id="built-month"><option value="">Month</option>${monthOptions}</select></label>
        <label>Year <select id="built-year"><option value="">Year</option>${yearOptions}</select></label>
      </div>
      <p class="message" id="year-message" role="status"></p>
    </fieldset>
  `;

  function updateResult() {
    const month = Number(getElement('built-month').value);
    const year = Number(getElement('built-year').value);

    if (!month || !year) {
      return;
    }

    const choiceId = pickVersion(check, year, month);
    const choice = product.optionGroups[0].choices.find((item) => item.id === choiceId);
    const message = getElement('year-message');

    onPick(choiceId);

    if (year === check.cutoffYear) {
      showMessage(
        message,
        `You most likely need: ${choice.name}. Cars from ${year} can vary.`,
        'bad',
      );
      message.insertAdjacentHTML(
        'beforeend',
        ` <a href="contact.html?topic=part&part=${product.id}">Contact us before you order</a>`,
      );
      return;
    }

    showMessage(message, `You need: ${choice.name}. We picked it for you.`);
  }

  getElement('built-month').addEventListener('change', updateResult);
  getElement('built-year').addEventListener('change', updateResult);
}
