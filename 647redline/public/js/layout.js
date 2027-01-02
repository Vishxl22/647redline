// Draws the header and footer on every page, so you only edit them here.

import { settings } from './settings.js';
import { escapeHtml, getElement } from './helpers.js';
import { updateCartCount } from './storage.js';

function headerHtml() {
  const accountNote = settings.demoAccounts ? '' : ' Accounts and garages are real and get saved.';
  const demoNote = settings.demoMode
    ? `<p class="demo-note">Draft store. Prices, stock, sales counts and the dyno run are samples. Nothing can be bought yet.${accountNote}</p>`
    : '';

  return `
    ${demoNote}
    <div class="header-row">
      <a class="logo" href="index.html">647<span>Redline</span></a>
      <nav aria-label="Main">
        <a href="index.html#parts">Parts</a>
        <a href="order.html">My order</a>
        <a href="garage.html">My garage</a>
        <a href="contact.html">Contact</a>
      </nav>
      <a class="cart-link" href="cart.html">Cart <b id="cart-count">0</b></a>
    </div>
  `;
}

function socialLinksHtml() {
  let links = '';

  if (settings.instagram) {
    links += `<a href="${escapeHtml(settings.instagram)}">Instagram</a>`;
  }
  if (settings.tiktok) {
    links += `<a href="${escapeHtml(settings.tiktok)}">TikTok</a>`;
  }

  return links;
}

function footerHtml() {
  return `
    <div class="footer-links">
      <a href="contact.html">Contact</a>
      <a href="order.html">Track an order</a>
      <a href="account.html">My account</a>
      <a href="contact.html?topic=warranty">Returns and warranty</a>
      <a href="policies.html">Policies and privacy</a>
      ${socialLinksHtml()}
    </div>
    <p>${escapeHtml(settings.shopName)}, Greater Toronto Area, Ontario</p>
    <p class="small">
      Nissan, Infiniti, Audi, Volkswagen and Apple CarPlay are trademarks of their owners, named here
      only to describe fit and compatibility. ${escapeHtml(settings.shopName)} is independent and not endorsed by them.
    </p>
  `;
}

export function showLayout() {
  getElement('site-header').innerHTML = headerHtml();
  getElement('site-footer').innerHTML = footerHtml();
  updateCartCount();
}
