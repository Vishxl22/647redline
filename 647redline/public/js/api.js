// Every request to the server goes through this file.
// In demo mode, demo-api.js (store) or demo-garage.js (accounts) answers instead of the real server.

import { answerDemoRequest } from './demo-api.js';
import { demoGarageAnswers } from './demo-garage.js';
import { settings } from './settings.js';

async function sendRequest(name, data) {
  const demoAccountAnswer = demoGarageAnswers[name]; // only account and garage requests have one

  if (demoAccountAnswer && settings.demoAccounts) {
    return demoAccountAnswer(data);
  }
  if (!demoAccountAnswer && settings.demoMode) {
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
    const error = new Error(answer.error || 'Something went wrong. Please try again.');
    error.needsLogin = response.status === 401;
    throw error;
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

// ----- Accounts -----

export function signUp(name, email, password) {
  return sendRequest('sign-up', { name, email, password });
}

export function logIn(email, password) {
  return sendRequest('log-in', { email, password });
}

export function logOut() {
  return sendRequest('log-out', {});
}

export function askForPasswordLink(email) {
  return sendRequest('forgot-password', { email });
}

export function resetPassword(token, password) {
  return sendRequest('reset-password', { token, password });
}

export function getProfile() {
  return sendRequest('profile', {});
}

export function saveProfile(profile) {
  return sendRequest('save-profile', profile);
}

export function deleteAccount(password) {
  return sendRequest('delete-account', { password });
}

// ----- My Garage -----
// Each of these returns the whole garage: { cars: [...] }.

export function getGarage() {
  return sendRequest('garage', {});
}

// Send the car's id to change it. Leave the id out to add a new car.
export function saveGarageCar(car) {
  return sendRequest('save-car', car);
}

export function deleteGarageCar(carId) {
  return sendRequest('delete-car', { carId });
}

export function addMod(carId, mod) {
  return sendRequest('add-mod', { carId, ...mod });
}

export function deleteMod(carId, modId) {
  return sendRequest('delete-mod', { carId, modId });
}

export function addCarPhoto(carId, photo) {
  const form = new FormData();
  form.append('carId', carId);
  form.append('photo', photo, 'car.jpg');

  return sendRequest('add-car-photo', form);
}

export function deleteCarPhoto(carId, photoId) {
  return sendRequest('delete-car-photo', { carId, photoId });
}
