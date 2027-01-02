// Parts that depend on the year the car is registered as pick the right version.

import assert from 'node:assert/strict';
import { openPage } from '../../helpers/test-page.js';

export const registeredYearCheck = {
  name: 'picks the version from the year the car is registered as',
  appliesTo: (product) => Boolean(product.yearCheck),

  async run(product) {
    const check = product.yearCheck;
    const page = await openPage(`product.html?id=${product.id}`, { keepStorage: false });
    await page.waitUntilShown('#registered-year');

    const cases = [
      [check.changeoverYear - 1, check.olderChoice],
      [check.changeoverYear + 1, check.newerChoice],
    ];
    for (const [year, choice] of cases) {
      page.choose('#registered-year', year);
      assert.ok(page.find(`#buy-box input[value="${choice}"]`).checked, `${year} needs ${choice}`);
    }

    for (const year of Object.keys(check.contactNotes)) {
      page.choose('#registered-year', year);
      assert.ok(page.find('#year-message a[href^="contact.html"]'), `${year} should contact us`);
    }
  },
};
