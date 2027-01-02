// Pretend server for demo mode. It lets you click through the whole site
// before Stripe, Supabase and shipping are connected. Nothing is charged.
// Accounts and garages are in demo-garage.js.

import { demoGarageAnswers } from './demo-garage.js';
import { settings } from './settings.js';
import { getVersions, getVisibleProducts } from './shop-rules.js';

function demoStock() {
  const stock = {};

  for (const product of getVisibleProducts()) {
    for (const version of getVersions(product)) {
      stock[version.sku] = { inStock: product.sampleStock, sold: null };
    }
  }

  // An example, so you can see the "sold" label.
  stock['plenum-spacer'].sold = 12;

  // The two CarPlay versions have different counts.
  stock['q50-carplay--wzin-4'].inStock = 2;

  return stock;
}

function demoOrder(data) {
  if (data.orderNumber !== '647-1001') {
    throw new Error('Demo: use order number 647-1001 with any email.');
  }

  return {
    orderNumber: '647-1001',
    status: 'waiting for fit check',
    needsFitPhoto: true,
    trackingLink: '',
    items: [
      {
        productId: 'q50-carplay',
        name: 'Q50 and Q60 module for Apple CarPlay',
        optionText: 'Version: WZIN-4, built before July 2015',
        quantity: 1,
      },
    ],
  };
}

export async function answerDemoRequest(name, data) {
  if (demoGarageAnswers[name]) {
    return demoGarageAnswers[name](data);
  }

  switch (name) {
    case 'stock':
      return demoStock();
    case 'shipping-rates':
      return { rates: settings.shipping.flatRates };
    case 'checkout':
      throw new Error('Demo: the Stripe payment page opens here once checkout is connected.');
    case 'order-status':
      return demoOrder(data);
    case 'reviews':
      return { reviews: [] };
    default:
      return { demo: true }; // contact form, stock alerts, photos and reviews
  }
}
