// The photos of one car, with buttons to add and delete them.

import { addCarPhoto, deleteCarPhoto } from '../api.js';
import { describeCar, escapeHtml, getElement, photoHtml, runWithButton } from '../helpers.js';
import { shrinkPhoto } from '../shrink-photo.js';
import { getDefaultPicture } from './car-card.js';

const MOST_PHOTOS = 6; // the server checks this too

// onChange(garage) runs after a photo is added or deleted.
export function showCarPhotos(container, car, onChange) {
  const label = describeCar(car);
  const defaultPicture = getDefaultPicture(car);
  const thumbnails = car.photos
    .map(
      (photo, index) => `
        <button type="button" data-photo="${index}" aria-label="Show photo ${index + 1}" aria-pressed="${index === 0}">
          <img src="${escapeHtml(photo.link)}" alt="">
        </button>`,
    )
    .join('');
  let shown = 0;

  container.innerHTML = `
    <div class="big-photo car-photo" id="car-photo">${photoHtml(car.photos[0]?.link || defaultPicture, label)}</div>
    ${car.photos.length > 1 ? `<div class="thumbnails">${thumbnails}</div>` : ''}
    ${car.photos.length === 0 && defaultPicture ? '<p class="small">This is a default picture. Add a photo to show your own car.</p>' : ''}
    <div class="photo-buttons">
      <label class="button plain" id="add-photo-label" ${car.photos.length >= MOST_PHOTOS ? 'hidden' : ''}>Add a photo
        <input id="car-photo-file" class="hidden-input" type="file" accept="image/jpeg,image/png,image/webp">
      </label>
      <button type="button" class="link-button" id="delete-photo" ${car.photos.length === 0 ? 'hidden' : ''}>Delete this photo</button>
    </div>
    <p class="message" id="photo-message" role="status"></p>`;

  const buttons = container.querySelectorAll('[data-photo]');
  for (const button of buttons) {
    button.addEventListener('click', () => {
      shown = Number(button.dataset.photo);
      getElement('car-photo').innerHTML = photoHtml(car.photos[shown].link, label);
      buttons.forEach((item) => item.setAttribute('aria-pressed', item === button));
    });
  }

  const fileBox = getElement('car-photo-file');
  fileBox.addEventListener('change', () => {
    if (fileBox.files.length > 0) {
      runWithButton(fileBox, getElement('photo-message'), async () => {
        getElement('photo-message').textContent = 'Saving your photo...';
        onChange(await addCarPhoto(car.id, await shrinkPhoto(fileBox.files[0])));
      });
    }
  });

  getElement('delete-photo').addEventListener('click', () => {
    runWithButton(getElement('delete-photo'), getElement('photo-message'), async () =>
      onChange(await deleteCarPhoto(car.id, car.photos[shown].id)),
    );
  });
}
