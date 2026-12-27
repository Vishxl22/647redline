// Big photo with thumbnails, zoom and dots that people can tap.

import { escapeHtml, getElement, photoHtml } from '../helpers.js';

function pointsHtml(photo) {
  return photo.points
    .map(
      (point, index) => `
        <button type="button" class="photo-point" data-point="${index}"
          style="left:${Number(point.x)}%; top:${Number(point.y)}%"
          aria-label="${escapeHtml(point.title)}"></button>`,
    )
    .join('');
}

// Shows one photo in the big frame. Also used when a colour with its own photo is picked.
export function showBigPhoto(photo) {
  const frame = getElement('big-photo');
  const note = getElement('point-note');

  frame.innerHTML = photoHtml(photo.file, photo.label) + pointsHtml(photo);
  frame.classList.remove('zoomed');
  note.textContent = photo.points.length > 0 ? 'Tap a dot to see what it is.' : '';

  for (const button of frame.querySelectorAll('.photo-point')) {
    button.addEventListener('click', () => {
      const point = photo.points[Number(button.dataset.point)];
      note.innerHTML = `<b>${escapeHtml(point.title)}</b> ${escapeHtml(point.text)}`;
    });
  }
}

export function showPhotos(product) {
  const thumbnails = product.photos
    .map(
      (photo, index) => `
        <button type="button" data-photo="${index}" aria-label="Show photo: ${escapeHtml(photo.label)}">
          ${photo.file ? `<img src="${escapeHtml(photo.file)}" alt="">` : index + 1}
        </button>`,
    )
    .join('');

  getElement('photos').innerHTML = `
    <div id="big-photo" class="big-photo"></div>
    <p id="point-note" class="point-note" role="status"></p>
    <div class="thumbnails">${thumbnails}</div>
  `;

  const buttons = getElement('photos').querySelectorAll('[data-photo]');

  for (const button of buttons) {
    button.addEventListener('click', () => {
      showBigPhoto(product.photos[Number(button.dataset.photo)]);
      buttons.forEach((item) => item.setAttribute('aria-pressed', item === button));
    });
  }

  // Click the photo to zoom in and out.
  getElement('big-photo').addEventListener('click', (event) => {
    if (event.target.tagName === 'IMG') {
      const bounds = event.target.getBoundingClientRect();
      const x = ((event.clientX - bounds.left) / bounds.width) * 100;
      const y = ((event.clientY - bounds.top) / bounds.height) * 100;

      event.target.style.transformOrigin = `${x}% ${y}%`;
      getElement('big-photo').classList.toggle('zoomed');
    }
  });

  buttons[0].setAttribute('aria-pressed', 'true');
  showBigPhoto(product.photos[0]);
}
