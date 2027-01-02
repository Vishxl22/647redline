// POST /api/save-profile
// Saves the name and delivery details. Only the name is needed.

import { saveProfile } from '../../services/accounts.js';
import { answerCustomer } from '../../services/login-cookies.js';
import { PROVINCES } from '../../services/order-checks.js';
import { CustomerError, readText } from '../../services/replies.js';

export function onRequestPost(context) {
  return answerCustomer(context, async (customer) => {
    const data = await context.request.json();

    if (data.province && !PROVINCES.includes(data.province)) {
      throw new CustomerError('Please choose a province.');
    }

    await saveProfile(context.env, customer.id, {
      name: readText(data.name, 'name', 100),
      phone: readText(data.phone, 'phone', 30, false),
      street: readText(data.street, 'street address', 200, false),
      city: readText(data.city, 'city', 100, false),
      province: data.province || '',
      postal_code: readText(data.postalCode, 'postal code', 7, false).toUpperCase(),
    });

    return { saved: true };
  });
}
