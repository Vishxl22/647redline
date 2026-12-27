// POST /api/fit-photo
// Saves the dash photo we use to confirm fit before shipping.

import { findOrder, saveFitPhoto, savePhoto } from '../../services/database.js';
import { emailShop } from '../../services/email.js';
import { answer, CustomerError, readEmail, readText } from '../../services/replies.js';

export function onRequestPost({ request, env }) {
  return answer(async () => {
    const form = await request.formData();
    const order = await findOrder(
      env,
      readText(form.get('orderNumber'), 'order number', 20),
      readEmail(form.get('email')),
    );

    if (order.status !== 'paid' || order.fit_check !== 'waiting for photo') {
      throw new CustomerError('This order does not need a photo.');
    }

    const path = await savePhoto(env, 'fit-checks', form.get('photo'));
    await saveFitPhoto(env, order.order_number, path);
    await emailShop(
      env,
      `Fit photo for ${order.order_number}`,
      `Car: ${order.car}\nPhoto: ${path}`,
    );

    return { sent: true };
  });
}
