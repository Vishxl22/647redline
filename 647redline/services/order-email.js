// The thank you email a customer gets after paying. Change its wording here.

import { formatPrice } from '../public/js/helpers.js';
import { settings } from '../public/js/settings.js';

function writeItem(item) {
  const option = item.option_text ? ` (${item.option_text})` : '';
  return `${item.quantity} x ${item.product_name}${option}: ${formatPrice(item.price * item.quantity)}`;
}

// order is the row from the orders table, with its order_items.
// totalPaid and tax are in dollars. They come from Stripe.
export function makeThankYouEmail(order, { totalPaid, tax, siteAddress }) {
  const orderPage = `${siteAddress}/order.html`;
  const nextStep =
    order.fit_check === 'waiting for photo'
      ? `One thing we need first: a clear photo of your dash with the main menu showing, so we can confirm the fit. Find your order here and send it:\n${orderPage}`
      : `We will pack your order next. See its status and tracking here:\n${orderPage}`;

  const parts = [
    `Hi ${order.name},`,
    `Thanks for buying from ${settings.shopName}! We got your payment.`,
    `Your order number is ${order.order_number}. Keep it for reference. You need it, and this email address, to look up your order.`,
    [
      'YOUR ORDER',
      ...order.order_items.map(writeItem),
      `Shipping, ${order.shipping_name}: ${formatPrice(order.shipping_price)}`,
      ...(tax > 0 ? [`Tax: ${formatPrice(tax)}`] : []),
      `Total paid: ${formatPrice(totalPaid)}`,
    ].join('\n'),
    [
      'SHIPPING TO',
      order.name,
      order.street,
      `${order.city}, ${order.province} ${order.postal_code}`,
      `Phone: ${order.phone}`,
    ].join('\n'),
    nextStep,
    `Something wrong, or a question? Reply to this email or call ${settings.phoneNumbers.join(' or ')}.`,
    settings.shopName,
  ];

  return {
    subject: `Thanks for your order ${order.order_number}`,
    text: parts.join('\n\n'),
  };
}
