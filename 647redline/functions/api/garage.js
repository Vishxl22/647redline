// POST /api/garage
// Returns the customer's cars with their mods and photos.

import { getGarage } from '../../services/garage.js';
import { answerCustomer } from '../../services/login-cookies.js';

export function onRequestPost(context) {
  return answerCustomer(context, (customer) => getGarage(context.env, customer.id));
}
