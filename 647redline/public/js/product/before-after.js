// Two photos on top of each other with a slider between them.

import { escapeHtml, getElement } from '../helpers.js';
import { settings } from '../settings.js';

export function showBeforeAfter(product) {
  const photos = product.beforeAfter;
  const isReady = photos && photos.before && photos.after;

  if (!isReady && !(photos && settings.showEmptySlots)) {
    return;
  }

  const section = getElement('before-after-section');
  section.hidden = false;

  if (!isReady) {
    section.innerHTML = `
      <h2>Before and after</h2>
      <div class="empty-slot wide-slot"><span>Two photos needed: ${escapeHtml(photos.label)} before and after, from the same spot</span></div>`;
    return;
  }

  section.innerHTML = `
    <h2>Before and after</h2>
    <div class="compare" id="compare">
      <img src="${escapeHtml(photos.after)}" alt="After: ${escapeHtml(photos.label)}">
      <img class="compare-before" src="${escapeHtml(photos.before)}" alt="Before: ${escapeHtml(photos.label)}">
    </div>
    <label class="compare-label">Drag to compare
      <input id="compare-slider" type="range" min="0" max="100" value="50">
    </label>
  `;

  getElement('compare-slider').addEventListener('input', (event) => {
    getElement('compare').style.setProperty('--split', `${event.target.value}%`);
  });
}
