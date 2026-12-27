// Every request to the server goes through this file.
// In demo mode, demo-api.js answers instead of the real server.

import { settings } from './settings.js';
import { answerDemoRequest } from './demo-api.js';

async function sendRequest(name, data) {
  if (settings.demoMode) {
    return answerDemoRequest(name, data);
  }

  const options = { method: 'POST' };

  if (data instanceof FormData) {
    options.body = data; // used when a photo is attached
  } else {
    options.headers = { 'Content-Type': 'application/json' };
    options.body = JSON.stringify(data);
  }

  const response = await fetch(`/api/${name}`, options);
  const answer = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(answer.error || 'Something went wrong. Please try again.');
  }

  return answer;
}

// Returns { 'plenum-spacer': { inStock: 6, sold: 12 }, ... }. sold is null below the limit.
export function getStock() {
  return sendRequest('stock', {});
}

export function getShippingRates(items, address) {
  return sendRequest('shipping-rates', { items, address });
}

export function startCheckout(order) {
  return sendRequest('checkout', order);
}

export function sendContactMessage(formData) {
  return sendRequest('contact', formData);
}

export function joinStockAlert(email, sku) {
  return sendRequest('stock-alert', { email, sku });
}

export function findOrder(orderNumber, email) {
  return sendRequest('order-status', { orderNumber, email });
}

export function sendFitPhoto(formData) {
  return sendRequest('fit-photo', formData);
}

export function getReviews(productId) {
  return sendRequest('reviews', { productId });
}

export function sendReview(review) {
  return sendRequest('add-review', review);
}
