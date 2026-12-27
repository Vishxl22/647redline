// POST /api/checkout
// Saves the order, holds the stock and returns the address of Stripe's payment page.

import { settings } from '../../public/js/settings.js';
import { cancelUnpaidOrder, createOrder } from '../../services/database.js';
import { readAddress, readItems } from '../../services/order-checks.js';
import { createPaymentPage } from '../../services/payments.js';
import { answer, CustomerError, readText } from '../../services/replies.js';
import { getShippingRates } from '../../services/shipping.js';

// Off-road parts need both boxes ticked. The exact wording is saved with the order.
function readAgreement(items, data) {
  if (!items.some((item) => item.product.offRoad)) {
    return null;
  }
  if (data.agreedOffRoad !== true || data.agreedNotOnRoad !== true) {
    throw new CustomerError('Please tick both boxes for the off-road parts.');
  }

  const { agreementVersion, agreementText, notOnRoadText } = settings.offRoadParts;
  return { version: agreementVersion, text: `${agreementText} ${notOnRoadText}` };
}

export function onRequestPost({ request, env }) {
  return answer(async () => {
    const data = await request.json();
    const items = readItems(data.items);
    const address = readAddress(data.address);

    // Ask for the shipping price again, so nobody can change it in their browser.
    const rates = await getShippingRates(env, items, address);
    const shipping = rates.find((rate) => rate.code === data.shippingCode);

    if (!shipping || shipping.price !== data.shippingPrice) {
      throw new CustomerError('The shipping price changed. Please see shipping prices again.');
    }

    const order = {
      items,
      address,
      shipping,
      car: readText(data.car, 'car', 100),
      needsFitCheck: items.some((item) => item.product.needsFitCheck),
      agreement: readAgreement(items, data),
    };

    order.orderNumber = await createOrder(env, order);

    try {
      return { paymentAddress: await createPaymentPage(env, order) };
    } catch (error) {
      await cancelUnpaidOrder(env, order.orderNumber); // put the stock back
      throw error;
    }
  });
}
