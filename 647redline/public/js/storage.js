// Remembers the cart, the chosen car and whether someone is logged in, in this browser.

import { findBySku } from './shop-rules.js';

function load(name, emptyValue) {
  try {
    return JSON.parse(localStorage.getItem(name)) ?? emptyValue;
  } catch {
    return emptyValue; // storage is blocked or damaged
  }
}

function save(name, value) {
  try {
    localStorage.setItem(name, JSON.stringify(value));
  } catch {
    // The page still works, it just will not remember this.
  }
}

// ----- Car -----

export function getCar() {
  return load('redline-car', null);
}

export function saveCar(car) {
  save('redline-car', car);
}

// ----- Login -----
// Only a hint, so pages know if it is worth asking for the profile. The server does the real check.

export function isLoggedIn() {
  return load('redline-logged-in', false);
}

export function setLoggedIn(value) {
  save('redline-logged-in', value);
}

// ----- Cart -----
// The cart is a list like [{ sku: 'plenum-spacer', quantity: 1 }].

export function getCart() {
  const savedItems = load('redline-cart', []);

  // Leave out parts that are no longer sold.
  return savedItems.filter((item) => findBySku(item.sku) && item.quantity > 0);
}

export function setCartQuantity(sku, quantity) {
  const cart = getCart().filter((item) => item.sku !== sku);

  if (quantity > 0) {
    cart.push({ sku, quantity });
  }

  save('redline-cart', cart);
  updateCartCount();
}

export function clearCart() {
  save('redline-cart', []);
  updateCartCount();
}

export function getCartQuantity(sku) {
  const item = getCart().find((cartItem) => cartItem.sku === sku);
  return item ? item.quantity : 0;
}

export function updateCartCount() {
  const countElement = document.getElementById('cart-count');

  if (countElement) {
    const total = getCart().reduce((sum, item) => sum + item.quantity, 0);
    countElement.textContent = total;
  }
}
