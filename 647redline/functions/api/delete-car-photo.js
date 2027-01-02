// POST /api/delete-car-photo
// Deletes one photo of a car.

import { deleteCarPhoto, getGarage } from '../../services/garage.js';
import { readId } from '../../services/garage-checks.js';
import { answerCustomer } from '../../services/login-cookies.js';

export function onRequestPost(context) {
  return answerCustomer(context, async (customer) => {
    const data = await context.request.json();
    await deleteCarPhoto(context.env, customer.id, readId(data.carId), readId(data.photoId));

    return getGarage(context.env, customer.id);
  });
}
