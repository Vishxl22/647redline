// POST /api/stock-alert
// Saves an email address for a sold-out part.

import { findBySku } from '../../public/js/shop-rules.js';
import { addStockAlert } from '../../services/database.js';
import { answer, CustomerError, readEmail } from '../../services/replies.js';

export function onRequestPost({ request, env }) {
  return answer(async () => {
    const data = await request.json();

    if (!findBySku(data.sku)) {
      throw new CustomerError('We could not find that part.');
    }

    await addStockAlert(env, readEmail(data.email), data.sku);
    return { saved: true };
  });
}
