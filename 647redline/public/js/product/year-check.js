// Helps people pick the right version from the year their car is registered as.

import { escapeHtml, getElement, showMessage } from '../helpers.js';

// Returns the id of the right choice. Empty in the changeover year, when it can be either one.
export function pickVersion(check, year) {
  if (year === check.changeoverYear) {
    return '';
  }

  return year < check.changeoverYear ? check.olderChoice : check.newerChoice;
}

export function showYearCheck(product, onPick) {
  const check = product.yearCheck;
  const yearOptions = check.years.map((year) => `<option>${year}</option>`).join('');

  getElement('year-check').innerHTML = `
    <fieldset class="year-check">
      <legend>${escapeHtml(check.question)}</legend>
      <p>Use the year on your ownership or registration, not the date the car was built.</p>
      <label>Year <select id="registered-year"><option value="">Year</option>${yearOptions}</select></label>
      <p class="message" id="year-message" role="status"></p>
    </fieldset>
  `;

  getElement('registered-year').addEventListener('change', (event) => {
    const year = Number(event.target.value);
    const message = getElement('year-message');

    if (!year) {
      showMessage(message, '');
      return;
    }

    const choiceId = pickVersion(check, year);
    const contactNote = check.contactNotes[year];

    if (choiceId) {
      onPick(choiceId);
    }

    if (contactNote) {
      showMessage(message, contactNote, 'bad');
      message.insertAdjacentHTML(
        'beforeend',
        ` <a href="contact.html?topic=part&part=${product.id}">Contact us before you order</a>`,
      );
      return;
    }

    const choice = product.optionGroups[0].choices.find((item) => item.id === choiceId);
    showMessage(message, `You need: ${choice.name}. We picked it for you.`);
  });
}
