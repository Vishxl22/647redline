// The whole store running inside a test: the real server code and the real tables,
// with pretend versions of the companies it talks to.
//
//   const shop = await TestShop.open();
//   const { status, answer } = await shop.send('stock', {});

import { existsSync, readFileSync } from 'node:fs';
import { FakeInternet } from './fake-internet.js';
import { FakeResend } from './fake-resend.js';
import { FakeShippo } from './fake-shippo.js';
import { FakeStripe } from './fake-stripe.js';
import { FakeSupabase } from './fake-supabase.js';
import { TestDatabase } from './test-database.js';
import { settings } from '../../public/js/settings.js';
import { changeSettings, resetSettings } from './test-settings.js';

const PROJECT = new URL('../../', import.meta.url);

// Made-up keys with the same names as .dev.vars.
export const TEST_KEYS = {
  SITE_ADDRESS: 'http://localhost:8788',
  SUPABASE_URL: 'https://test.supabase.co',
  SUPABASE_SECRET_KEY: 'test-key',
  STRIPE_SECRET_KEY: 'sk_test_fake',
  STRIPE_WEBHOOK_SECRET: 'whsec_test',
  SHIPPO_API_KEY: 'shippo-test',
  SHIP_FROM_STREET: '2 Shop Street',
  SHIP_FROM_CITY: 'Toronto',
  SHIP_FROM_PROVINCE: 'ON',
  SHIP_FROM_POSTAL_CODE: 'M5V 2T6',
  RESEND_API_KEY: 'resend-test',
  EMAIL_FROM: 'orders@example.com',
};

// Answers the website's own addresses: /api/... runs the server code, anything else is a file.
class ShopWebsite {
  constructor(keys) {
    this.keys = keys;
  }

  handles(url) {
    return url.origin === this.keys.SITE_ADDRESS;
  }

  async answer(request) {
    const { pathname } = new URL(request.url);

    if (pathname.startsWith('/api/')) {
      const { onRequestPost } = await import(new URL(`functions${pathname}.js`, PROJECT));
      return onRequestPost({ request, env: this.keys });
    }

    const file = new URL(`public${pathname}`, PROJECT);
    return existsSync(file)
      ? new Response(readFileSync(file))
      : new Response('Not found', { status: 404 });
  }
}

export class TestShop {
  static async open() {
    return new TestShop(await TestDatabase.open());
  }

  constructor(database) {
    this.keys = { ...TEST_KEYS };
    this.database = database;
    this.supabase = new FakeSupabase(database);
    this.stripe = new FakeStripe(TEST_KEYS.STRIPE_WEBHOOK_SECRET);
    this.shippo = new FakeShippo();
    this.resend = new FakeResend();

    this.companies = [this.supabase, this.stripe, this.shippo, this.resend];
    this.internet = new FakeInternet([new ShopWebsite(this.keys), ...this.companies]);
    this.internet.start();
    resetSettings();
  }

  // Run this before each test, so one test cannot affect the next.
  async reset() {
    Object.assign(this.keys, TEST_KEYS);
    this.companies.forEach((company) => company.reset());
    resetSettings();
    await this.database.reset();
  }

  async close() {
    this.internet.stop();
    await this.database.close();
  }

  // Sends a request to functions/api/<name>.js the way the website does.
  // data is an object, or a FormData when there is a photo.
  async send(name, data) {
    const isForm = typeof data.append === 'function';

    return this.sendRaw(name, {
      headers: isForm ? {} : { 'Content-Type': 'application/json' },
      body: isForm ? data : JSON.stringify(data),
    });
  }

  async sendRaw(name, { headers, body }) {
    const response = await fetch(`/api/${name}`, { method: 'POST', headers, body });
    return { status: response.status, answer: await response.json() };
  }

  showOffRoadParts() {
    changeSettings({ offRoadParts: { ...settings.offRoadParts, show: true } });
  }

  // Does what Stripe does after a customer pays.
  async payFor(orderNumber) {
    const page = this.stripe.paymentPages.find((item) => item.orderNumber === orderNumber);
    const order = await this.getOrder(orderNumber);
    const message = this.stripe.makeMessage('checkout.session.completed', {
      metadata: { order_number: orderNumber },
      payment_status: 'paid',
      payment_intent: 'pi_test',
      amount_total: page.totalCents,
      customer_details: { email: order.email },
    });

    return this.sendRaw('stripe-webhook', message);
  }

  getOrder(orderNumber) {
    return this.database.getOne('select * from orders where order_number = $1', [orderNumber]);
  }
}

// The server writes unexpected errors in its log. Use this when a test causes one on purpose.
export function hideServerLog(test) {
  test.mock.method(console, 'error', () => {});
  test.mock.method(console, 'log', () => {});
}
