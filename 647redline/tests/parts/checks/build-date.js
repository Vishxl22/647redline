// Parts that depend on the month the car was built pick the right version.

import assert from 'node:assert/strict';
import { openPage } from '../../helpers/test-page.js';

export const buildDateCheck = {
  name: 'picks the version from the month the car was built',
  appliesTo: (product) => Boolean(product.buildDateCheck),

  async run(product) {
    const check = product.buildDateCheck;
    const page = await openPage(`product.html?id=${product.id}`, { keepStorage: false });
    await page.waitUntilShown('#built-month');

    const cases = [
      [check.cutoffYear - 1, check.beforeChoice],
      [check.cutoffYear + 1, check.afterChoice],
    ];
    for (const [year, choice] of cases) {
      page.choose('#built-month', check.cutoffMonth);
      page.choose('#built-year', year);
      assert.ok(page.find(`#buy-box input[value="${choice}"]`).checked, `${year} needs ${choice}`);
    }
  },
};
