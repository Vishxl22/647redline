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

// Returns the id of the right choice, or '' when the date is in the cutoff month.
export function pickVersion(check, year, month) {
  const builtMonths = year * 12 + month;
  const cutoffMonths = check.cutoffYear * 12 + check.cutoffMonth;

  if (builtMonths < cutoffMonths) {
    return check.beforeChoice;
  }
  if (builtMonths > cutoffMonths) {
    return check.afterChoice;
  }
  return '';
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
    const message = getElement('year-message');

    if (!choiceId) {
      showMessage(
        message,
        'That is the month the parts changed. Contact us before you order.',
        'bad',
      );
      return;
    }

    const choice = product.optionGroups[0].choices.find((item) => item.id === choiceId);
    showMessage(message, `You need: ${choice.name}. We picked it for you.`);
    onPick(choiceId);
  }

  getElement('built-month').addEventListener('change', updateResult);
  getElement('built-year').addEventListener('change', updateResult);
}
