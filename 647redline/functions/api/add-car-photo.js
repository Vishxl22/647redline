// POST /api/add-car-photo
// Saves a photo of a car. The website shrinks it first, which also removes its location.

import { addCarPhoto, getGarage } from '../../services/garage.js';
import { readId } from '../../services/garage-checks.js';
import { answerCustomer } from '../../services/login-cookies.js';

export function onRequestPost(context) {
  return answerCustomer(context, async (customer) => {
    const form = await context.request.formData();
    await addCarPhoto(context.env, customer.id, readId(form.get('carId')), form.get('photo'));

    return getGarage(context.env, customer.id);
  });
}
