// Your real settings in public/js/settings.js. Catches typing mistakes before customers do.

import assert from 'node:assert/strict';
import { test } from 'node:test';
import { settings } from '../../public/js/settings.js';

test('switches are true or false', () => {
  for (const name of ['demoMode', 'demoAccounts', 'showEmptySlots', 'collectTax']) {
    assert.equal(typeof settings[name], 'boolean', `${name} must be true or false, no quotes`);
  }
  assert.equal(typeof settings.offRoadParts.show, 'boolean');
});

test('shipping has a mode and real prices', () => {
  const { mode, flatRates } = settings.shipping;
  const codes = flatRates.map((rate) => rate.code);

  assert.ok(['flat', 'live'].includes(mode), 'mode must be flat or live');
  assert.ok(flatRates.length > 0 && flatRates.every((rate) => rate.price >= 0));
  assert.equal(new Set(codes).size, codes.length, 'two shipping choices have the same code');
});

test('the contact email and phone numbers look right', () => {
  assert.match(settings.contactEmail, /^[^\s@]+@[^\s@]+\.[^\s@]+$/);
  for (const phone of settings.phoneNumbers) {
    assert.match(phone, /^\d{3}-\d{3}-\d{4}$/);
  }
});

test('social links are empty or full addresses', () => {
  for (const link of [settings.instagram, settings.tiktok]) {
    assert.ok(link === '' || link.startsWith('https://'), `${link} must start with https://`);
  }
});

test('no secret keys, because visitors can read this file', () => {
  assert.doesNotMatch(JSON.stringify(settings), /sk_(live|test)_|whsec_|sb_secret_/);
});
