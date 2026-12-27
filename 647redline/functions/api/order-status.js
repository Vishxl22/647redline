// POST /api/order-status
// Shows a customer their own order.

import { findOrder } from '../../services/database.js';
import { answer, readEmail, readText } from '../../services/replies.js';

export function onRequestPost({ request, env }) {
  return answer(async () => {
    const data = await request.json();
    const order = await findOrder(
      env,
      readText(data.orderNumber, 'order number', 20),
      readEmail(data.email),
    );

    return {
      orderNumber: order.order_number,
      status: order.status,
      needsFitPhoto: order.status === 'paid' && order.fit_check === 'waiting for photo',
      trackingLink: order.tracking_link,
      items: order.order_items.map((item) => ({
        productId: item.product_id,
        name: item.product_name,
        optionText: item.option_text,
        quantity: item.quantity,
      })),
    };
  });
}
