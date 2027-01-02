// POST /api/delete-car
// Deletes a car with its mods and photos.

import { deleteCar, getGarage } from '../../services/garage.js';
import { readId } from '../../services/garage-checks.js';
import { answerCustomer } from '../../services/login-cookies.js';

export function onRequestPost(context) {
  return answerCustomer(context, async (customer) => {
    const data = await context.request.json();
    await deleteCar(context.env, customer.id, readId(data.carId));

    return getGarage(context.env, customer.id);
  });
}
