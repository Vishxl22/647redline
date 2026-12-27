// Reviews from people who bought the part. You approve each one in the database first.

import { getReviews } from '../api.js';
import { escapeHtml, getElement } from '../helpers.js';
import { settings } from '../settings.js';

function reviewHtml(review) {
  return `
    <blockquote>
      <p class="stars" aria-label="${Number(review.stars)} out of 5 stars">${'★'.repeat(review.stars)}${'☆'.repeat(5 - review.stars)}</p>
      <p>${escapeHtml(review.comment)}</p>
      <footer>${escapeHtml(review.name)}${review.car ? `, ${escapeHtml(review.car)}` : ''}. Verified buyer.</footer>
    </blockquote>`;
}

export async function showReviews(product) {
  const answer = await getReviews(product.id).catch(() => ({ reviews: [] }));

  if (answer.reviews.length === 0 && !settings.showEmptySlots) {
    return;
  }

  const section = getElement('reviews-section');
  const reviews = answer.reviews.map(reviewHtml).join('');

  section.hidden = false;
  section.innerHTML = `
    <h2>Reviews</h2>
    <div class="review-list">${reviews || '<p>No reviews yet. Buyers can leave one from their order page.</p>'}</div>
  `;
}
