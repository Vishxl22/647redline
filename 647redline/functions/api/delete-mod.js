// POST /api/delete-mod
// Takes a mod off a car.

import { deleteMod, getGarage } from '../../services/garage.js';
import { readId } from '../../services/garage-checks.js';
import { answerCustomer } from '../../services/login-cookies.js';

export function onRequestPost(context) {
  return answerCustomer(context, async (customer) => {
    const data = await context.request.json();
    await deleteMod(context.env, customer.id, readId(data.carId), readId(data.modId));

    return getGarage(context.env, customer.id);
  });
}
