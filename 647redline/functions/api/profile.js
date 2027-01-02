// POST /api/profile
// Returns the customer's own details.

import { answerCustomer } from '../../services/login-cookies.js';

export function onRequestPost(context) {
  return answerCustomer(context, async (customer) => ({
    name: customer.name,
    email: customer.email,
    phone: customer.phone,
    street: customer.street,
    city: customer.city,
    province: customer.province,
    postalCode: customer.postal_code,
  }));
}
