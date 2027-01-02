// Pretend Stripe. Remembers each payment page and can write the messages Stripe sends us.

import Stripe from 'stripe';

export class FakeStripe {
  constructor(webhookSecret) {
    this.webhookSecret = webhookSecret;
    this.reset();
  }

  reset() {
    this.paymentPages = []; // what we asked Stripe to charge
    this.isBroken = false; // true makes Stripe refuse to open a payment page
    this.feeInCents = 538;
  }

  handles(url) {
    return url.hostname === 'api.stripe.com';
  }

  async answer(request) {
    const { pathname } = new URL(request.url);

    if (pathname === '/v1/customers') {
      return Response.json({ id: 'cus_test' });
    }
    if (pathname === '/v1/checkout/sessions') {
      return this.openPaymentPage(new URLSearchParams(await request.text()));
    }
    if (pathname.startsWith('/v1/payment_intents/')) {
      const fee = { balance_transaction: { fee: this.feeInCents } };
      return Response.json({ id: 'pi_test', latest_charge: fee });
    }

    throw new Error(`FakeStripe does not know ${pathname}`);
  }

  openPaymentPage(form) {
    if (this.isBroken) {
      return Response.json({ error: { message: 'Stripe is broken' } }, { status: 400 });
    }

    const lines = [];
    for (let i = 0; form.has(`line_items[${i}][quantity]`); i++) {
      lines.push({
        name: form.get(`line_items[${i}][price_data][product_data][name]`),
        cents: Number(form.get(`line_items[${i}][price_data][unit_amount]`)),
        currency: form.get(`line_items[${i}][price_data][currency]`),
        quantity: Number(form.get(`line_items[${i}][quantity]`)),
      });
    }

    this.paymentPages.push({
      orderNumber: form.get('metadata[order_number]'),
      successAddress: form.get('success_url'),
      collectsTax: form.get('automatic_tax[enabled]') === 'true',
      lines,
      totalCents: lines.reduce((total, line) => total + line.cents * line.quantity, 0),
    });

    return Response.json({ id: 'cs_test', url: 'https://checkout.stripe.com/test-page' });
  }

  // Makes the signed message Stripe sends to /api/stripe-webhook.
  // type is 'checkout.session.completed' or 'checkout.session.expired'.
  makeMessage(type, session, secret = this.webhookSecret) {
    const body = JSON.stringify({
      id: 'evt_test',
      object: 'event',
      type,
      data: { object: session },
    });
    const signature = Stripe.webhooks.generateTestHeaderString({ payload: body, secret });

    return { body, headers: { 'stripe-signature': signature } };
  }
}
