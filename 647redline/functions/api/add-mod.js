// POST /api/add-mod
// Adds a mod to a car. It can be from any brand.

import { addMod, getGarage } from '../../services/garage.js';
import { readId, readMod } from '../../services/garage-checks.js';
import { answerCustomer } from '../../services/login-cookies.js';

export function onRequestPost(context) {
  return answerCustomer(context, async (customer) => {
    const data = await context.request.json();
    await addMod(context.env, customer.id, readId(data.carId), readMod(data));

    return getGarage(context.env, customer.id);
  });
}
