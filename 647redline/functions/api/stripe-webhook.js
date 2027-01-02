// POST /api/stripe-webhook
// Stripe calls this when someone pays, or when a payment page runs out of time.

import { settings } from '../../public/js/settings.js';
import {
  cancelUnpaidOrder,
  getOrder,
  markOrderPaid,
  saveStripeFee,
} from '../../services/database.js';
import { emailShop, sendEmail } from '../../services/email.js';
import { makeThankYouEmail } from '../../services/order-email.js';
import { getStripeFee, readStripeMessage } from '../../services/payments.js';
import { sendJson } from '../../services/replies.js';

async function sendOrderEmails(env, order, session) {
  const email = makeThankYouEmail(order, {
    totalPaid: session.amount_total / 100,
    tax: (session.total_details?.amount_tax ?? 0) / 100,
    siteAddress: env.SITE_ADDRESS,
  });

  // EMAIL_FROM may not have an inbox, so replies go to the shop's own email.
  await sendEmail(env, { ...email, to: order.email, replyTo: settings.contactEmail });
  await emailShop(
    env,
    `New order ${order.order_number}`,
    `Open the orders table in Supabase to see order ${order.order_number}.`,
  );
}

async function handlePaidOrder(env, session) {
  const orderNumber = session.metadata.order_number;

  // Read the order first. If that fails, Stripe tries again and the email is not lost.
  const order = await getOrder(env, orderNumber);
  const isNew = await markOrderPaid(
    env,
    orderNumber,
    session.payment_intent,
    session.amount_total / 100,
  );

  if (!isNew) {
    return; // Stripe sent this message before
  }

  await sendOrderEmails(env, order, session);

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
