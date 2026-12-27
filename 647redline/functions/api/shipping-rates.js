// POST /api/shipping-rates
// Returns shipping choices for a cart and address.

import { readAddress, readItems } from '../../services/order-checks.js';
import { answer } from '../../services/replies.js';
import { getShippingRates } from '../../services/shipping.js';

export function onRequestPost({ request, env }) {
  return answer(async () => {
    const data = await request.json();
    const rates = await getShippingRates(env, readItems(data.items), readAddress(data.address));

    return { rates };
  });
}
