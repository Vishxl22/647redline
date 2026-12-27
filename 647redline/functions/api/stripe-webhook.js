// POST /api/stripe-webhook
// Stripe calls this when someone pays, or when a payment page runs out of time.

import { cancelUnpaidOrder, markOrderPaid, saveStripeFee } from '../../services/database.js';
import { emailShop, sendEmail } from '../../services/email.js';
import { getStripeFee, readStripeMessage } from '../../services/payments.js';
import { sendJson } from '../../services/replies.js';

async function sendOrderEmails(env, orderNumber, customerEmail) {
  const orderPage = `${env.SITE_ADDRESS}/order.html`;

  await sendEmail(env, {
    to: customerEmail,
    subject: `We got your order ${orderNumber}`,
    text: `Thanks for your order.\n\nOrder number: ${orderNumber}\nCheck its status, or send a fit photo if we asked for one: ${orderPage}`,
  });
  await emailShop(
    env,
    `New order ${orderNumber}`,
    `Open the orders table in Supabase to see order ${orderNumber}.`,
  );
}

async function handlePaidOrder(env, session) {
  const orderNumber = session.metadata.order_number;
  const isNew = await markOrderPaid(
    env,
    orderNumber,
    session.payment_intent,
    session.amount_total / 100,
  );

  if (!isNew) {
    return; // Stripe sent this message before
  }

  await sendOrderEmails(env, orderNumber, session.customer_details.email);

  const fee = await getStripeFee(env, session.payment_intent);
  if (fee !== null) {
    await saveStripeFee(env, orderNumber, fee);
  }
}

export async function onRequestPost({ request, env }) {
  let message;

  try {
    message = await readStripeMessage(env, request);
  } catch {
    return sendJson({ error: 'This message did not come from Stripe.' }, 400);
  }

  const session = message.data.object;

  // Ignore payments that were not started by this website.
  if (!session.metadata?.order_number) {
    return sendJson({ received: true });
  }

  try {
    if (message.type === 'checkout.session.completed' && session.payment_status === 'paid') {
      await handlePaidOrder(env, session);
    }
    if (message.type === 'checkout.session.expired') {
      await cancelUnpaidOrder(env, session.metadata.order_number);
    }
  } catch (error) {
    console.error(error);
    return sendJson({ error: 'Please send this again later.' }, 500); // Stripe tries again
  }

  return sendJson({ received: true });
}
