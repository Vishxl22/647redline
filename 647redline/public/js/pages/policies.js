// Policies page. The wording is in policies.html, the numbers come from settings.js.

import { getElement } from '../helpers.js';
import { showLayout } from '../layout.js';
import { settings } from '../settings.js';

showLayout();
getElement('return-days').textContent = settings.returnDays;
getElement('warranty-length').textContent = settings.intakeWarranty || 'to be confirmed';
