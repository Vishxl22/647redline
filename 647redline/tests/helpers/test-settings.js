// The settings the tests use. They never change settings.js, and the tests keep working
// when you change a price or switch in there.

import { settings } from '../../public/js/settings.js';

const TEST_SETTINGS = {
  demoMode: false,
  demoAccounts: false,
  showEmptySlots: false,
  showSoldFrom: 10,
  lowStockFrom: 3,
  collectTax: false,
  shipping: {
    mode: 'flat',
    flatRates: [
      { code: 'standard', name: 'Standard', days: '4 to 8 business days', price: 20 },
      { code: 'express', name: 'Express', days: '1 to 3 business days', price: 35 },
    ],
  },
  offRoadParts: {
    show: false,
    agreementVersion: 'test-1',
    agreementText: 'Off-road use only.',
    notOnRoadText: 'Not driven on public roads.',
  },
};

// Example: changeSettings({ collectTax: true })
export function changeSettings(changes) {
  Object.assign(settings, structuredClone(changes));
}

export function resetSettings() {
  changeSettings(TEST_SETTINGS);
}
