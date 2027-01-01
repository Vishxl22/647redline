// PAYMENTS
// This is the only file that talks to Stripe.
//
// Stripe guide: https://docs.stripe.com/payments/checkout

import Stripe from 'stripe';
import { settings } from '../public/js/settings.js';

const PAYMENT_MINUTES = 31; // Stripe's shortest time limit is 30 minutes

function connectStripe(env) {
  return new Stripe(env.STRIPE_SECRET_KEY, { httpClient: Stripe.createFetchHttpClient() });
}

function toCents(dollars) {
  return Math.round(dollars * 100);
}

function makeLine(name, description, price, quantity) {
  return {
    quantity,
    price_data: {
      currency: 'cad',
      unit_amount: toCents(price),
      product_data: description ? { name, description } : { name },
    },
  };
}

// Creates Stripe's payment page and returns its address.
export async function createPaymentPage(env, order) {
  const stripe = connectStripe(env);
  const address = {
    line1: order.address.street,
    city: order.address.city,
    state: order.address.province,
    postal_code: order.address.postalCode,
    country: 'CA',
  };

  const customer = await stripe.customers.create({
    name: order.address.name,
    email: order.address.email,
    address,
    shipping: { name: order.address.name, phone: order.address.phone, address },
  });

  const lines = order.items.map((item) =>
    makeLine(item.product.name, item.optionText, item.price, item.quantity),
  );
  if (order.shipping.price > 0) {
    lines.push(makeLine(`Shipping: ${order.shipping.name}`, '', order.shipping.price, 1));
  }

  const session = await stripe.checkout.sessions.create({
    mode: 'payment',
    allowed_payment_method_types: ['card'],
    customer: customer.id,
    line_items: lines,
    automatic_tax: { enabled: settings.collectTax },
    metadata: { order_number: order.orderNumber },
    payment_intent_data: { description: `Order ${order.orderNumber}` },
    expires_at: Math.floor(Date.now() / 1000) + PAYMENT_MINUTES * 60,
    success_url: `${env.SITE_ADDRESS}/order.html?paid=${order.orderNumber}`,
    cancel_url: `${env.SITE_ADDRESS}/cart.html`,
  });

  return session.url;
}

// Makes sure a message really came from Stripe. Throws an error if it did not.
export async function readStripeMessage(env, request) {
  const body = await request.text();
  const signature = request.headers.get('stripe-signature');

  return connectStripe(env).webhooks.constructEventAsync(
    body,
    signature,
    env.STRIPE_WEBHOOK_SECRET,
    undefined,
    Stripe.createSubtleCryptoProvider(),
  );
}

// Returns Stripe's fee in dollars, or null if Stripe has not worked it out yet.
export async function getStripeFee(env, paymentId) {
  const payment = await connectStripe(env).paymentIntents.retrieve(paymentId, {
    expand: ['latest_charge.balance_transaction'],
  });
  const fee = payment.latest_charge?.balance_transaction?.fee;

  return typeof fee === 'number' ? fee / 100 : null;
}
