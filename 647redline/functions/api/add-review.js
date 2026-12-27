// POST /api/add-review
// Saves a review, but only from someone who bought the part. You approve it in the database.

import { findOrder, saveReview } from '../../services/database.js';
import { answer, CustomerError, readEmail, readText } from '../../services/replies.js';

export function onRequestPost({ request, env }) {
  return answer(async () => {
    const data = await request.json();
    const order = await findOrder(
      env,
      readText(data.orderNumber, 'order number', 20),
      readEmail(data.email),
    );
    const boughtIt = order.order_items.some((item) => item.product_id === data.productId);

    if (!boughtIt || !['shipped', 'delivered'].includes(order.status)) {
      throw new CustomerError('You can review a part after it ships.');
    }
    if (!Number.isInteger(data.stars) || data.stars < 1 || data.stars > 5) {
      throw new CustomerError('Please choose 1 to 5 stars.');
    }

    await saveReview(env, {
      order_number: order.order_number,
      product_id: data.productId,
      stars: data.stars,
      name: readText(data.name, 'name', 50),
      car: readText(data.car, 'car', 100, false),
      comment: readText(data.comment, 'review', 1000),
    });

    return { saved: true };
  });
}
