// POST /api/save-car
// Adds a car, or changes one when the request has its id.

import { addCar, changeCar, getGarage } from '../../services/garage.js';
import { readCar, readId } from '../../services/garage-checks.js';
import { answerCustomer } from '../../services/login-cookies.js';

export function onRequestPost(context) {
  return answerCustomer(context, async (customer) => {
    const data = await context.request.json();
    const car = readCar(data);

    if (data.id) {
      await changeCar(context.env, customer.id, readId(data.id), car);
    } else {
      await addCar(context.env, customer.id, car);
    }

    return getGarage(context.env, customer.id);
  });
}
