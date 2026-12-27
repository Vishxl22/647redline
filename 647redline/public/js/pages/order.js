// Order page: look up an order, send the fit photo and leave a review.
// Stripe also sends customers here after they pay (order.html?paid=647-1001).

import { findOrder, sendFitPhoto, sendReview } from '../api.js';
import { escapeHtml, getElement, runWithButton, showMessage } from '../helpers.js';
import { showLayout } from '../layout.js';
import { getFromAddress } from '../navigation.js';
import { clearCart } from '../storage.js';

const REVIEW_STATUSES = ['shipped', 'delivered'];

function isWebLink(address) {
  return address.startsWith('https://');
}

function fitPhotoFormHtml() {
  return `
    <form id="fit-form">
      <h3>We need a photo before we ship</h3>
      <p>Send a clear photo of your dash with the main menu showing. We use it to confirm the fit.</p>
      <label>Photo, up to 5 MB <input id="fit-photo" type="file" accept="image/jpeg,image/png,image/webp" required></label>
      <button type="submit" id="fit-button">Send photo</button>
      <p class="message" id="fit-message" role="status"></p>
    </form>`;
}

function reviewFormHtml(order) {
  const parts = order.items
    .map(
      (item) => `<option value="${escapeHtml(item.productId)}">${escapeHtml(item.name)}</option>`,
    )
    .join('');

  return `
    <form id="review-form">
      <h3>Leave a review</h3>
      <label>Part <select id="review-part">${parts}</select></label>
      <label>Stars <select id="review-stars"><option>5</option><option>4</option><option>3</option><option>2</option><option>1</option></select></label>
      <label>Name to show <input id="review-name" maxlength="50" required></label>
      <label>Your car (optional) <input id="review-car" maxlength="100"></label>
      <label>Review <textarea id="review-comment" rows="4" maxlength="1000" required></textarea></label>
      <button type="submit" id="review-button">Send review</button>
      <p class="message" id="review-message" role="status"></p>
    </form>`;
}

function showOrder(order, email) {
  const items = order.items
    .map((item) => {
      const option = item.optionText ? ` (${escapeHtml(item.optionText)})` : '';
      return `<li>${Number(item.quantity)} x ${escapeHtml(item.name)}${option}</li>`;
    })
    .join('');
  const tracking = isWebLink(order.trackingLink)
    ? `<a class="button" href="${escapeHtml(order.trackingLink)}">Track the package</a>`
    : '';
  const canReview = REVIEW_STATUSES.includes(order.status);

  getElement('order-result').innerHTML = `
    <h2>Order ${escapeHtml(order.orderNumber)}</h2>
    <p class="order-status">Status: <b>${escapeHtml(order.status)}</b></p>
    <ul>${items}</ul>
    ${tracking}
    ${order.needsFitPhoto ? fitPhotoFormHtml() : ''}
    ${canReview ? reviewFormHtml(order) : ''}
  `;

  if (order.needsFitPhoto) {
    addFitPhotoEvent(order, email);
  }
  if (canReview) {
    addReviewEvent(order, email);
  }
}

function addFitPhotoEvent(order, email) {
  getElement('fit-form').addEventListener('submit', (event) => {
    event.preventDefault();

    runWithButton(getElement('fit-button'), getElement('fit-message'), async () => {
      const formData = new FormData();
      formData.append('orderNumber', order.orderNumber);
      formData.append('email', email);
      formData.append('photo', getElement('fit-photo').files[0]);

      const answer = await sendFitPhoto(formData);
      showMessage(
        getElement('fit-message'),
        answer.demo ? 'Demo: nothing was sent.' : 'Got it. We will check the fit and email you.',
      );
    });
  });
}

function addReviewEvent(order, email) {
  getElement('review-form').addEventListener('submit', (event) => {
    event.preventDefault();

    runWithButton(getElement('review-button'), getElement('review-message'), async () => {
      await sendReview({
        orderNumber: order.orderNumber,
        email,
        productId: getElement('review-part').value,
        stars: Number(getElement('review-stars').value),
        name: getElement('review-name').value.trim(),
        car: getElement('review-car').value.trim(),
        comment: getElement('review-comment').value.trim(),
      });
      showMessage(getElement('review-message'), 'Thanks. It will show once we approve it.');
    });
  });
}

function showThanks() {
  const paidOrder = getFromAddress('paid');

  if (paidOrder) {
    clearCart();
    getElement('order-title').textContent = 'Thanks for your order';
    getElement('order-intro').textContent =
      'Save your order number. Enter the email you used to see the status and any next step.';
    getElement('order-number').value = paidOrder;
  }
}

showLayout();
showThanks();

getElement('order-form').addEventListener('submit', (event) => {
  event.preventDefault();
  getElement('order-message').textContent = '';

  runWithButton(getElement('find-button'), getElement('order-message'), async () => {
    const email = getElement('order-email').value.trim();
    const order = await findOrder(getElement('order-number').value.trim(), email);
    showOrder(order, email);
  });
});
