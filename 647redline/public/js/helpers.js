// Small functions used on many pages.

import { settings } from './settings.js';

export function getElement(id) {
  return document.getElementById(id);
}

// Makes text safe to place inside HTML.
export function escapeHtml(text) {
  return String(text)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

export function formatPrice(amount) {
  const hasCents = !Number.isInteger(amount);
  return `$${amount.toFixed(hasCents ? 2 : 0)} CAD`;
}

export function describeCar(car) {
  return `${car.year} ${car.model} (${car.engine})`;
}

// Shows a photo, or a labelled box while the photo is missing.
export function photoHtml(file, label) {
  if (file) {
    return `<img src="${escapeHtml(file)}" alt="${escapeHtml(label)}" loading="lazy">`;
  }

  if (settings.showEmptySlots) {
    return `<div class="empty-slot"><span>Photo needed: ${escapeHtml(label)}</span></div>`;
  }

  return '<div class="empty-slot"></div>';
}

// Shows a short message under a form. type is 'good' or 'bad'.
export function showMessage(element, text, type = 'good') {
  element.textContent = text;
  element.className = `message ${type}`;
}

// Runs a form's task once at a time and shows any error to the customer.
export async function runWithButton(button, messageElement, task) {
  button.disabled = true;

  try {
    await task();
  } catch (error) {
    showMessage(messageElement, error.message, 'bad');
  } finally {
    button.disabled = false;
  }
}
