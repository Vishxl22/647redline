// Policies page

import assert from 'node:assert/strict';
import { test } from 'node:test';
import { openPage } from '../helpers/test-page.js';
import { changeSettings } from '../helpers/test-settings.js';

test('the return days come from settings.js', async () => {
  changeSettings({ returnDays: 45 });
  const page = await openPage('policies.html');
  assert.equal(page.text('#return-days'), '45');
});
