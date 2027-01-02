// Policies page. The wording is in policies.html. The return days come from settings.js
// and the warranty lengths come from data/products.js.

import { escapeHtml, getElement } from '../helpers.js';
import { showLayout } from '../layout.js';
import { settings } from '../settings.js';
import { getVisibleProducts } from '../shop-rules.js';

showLayout();
getElement('return-days').textContent = settings.returnDays;
getElement('warranty-list').innerHTML = getVisibleProducts()
  .filter((product) => product.warranty)
  .map((product) => `<li>${escapeHtml(`${product.name}: ${product.warranty}`)}</li>`)
  .join('');
