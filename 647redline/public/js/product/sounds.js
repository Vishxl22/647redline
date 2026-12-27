// Sound clips. Only one plays at a time, and none start by themselves.

import { escapeHtml, getElement } from '../helpers.js';
import { settings } from '../settings.js';

function soundHtml(sound) {
  const player = sound.file
    ? `<audio controls preload="none" src="${escapeHtml(sound.file)}"></audio>`
    : '<div class="empty-slot small-slot"><span>Sound clip needed</span></div>';

  return `<div class="sound"><h3>${escapeHtml(sound.title)}</h3>${player}</div>`;
}

export function showSounds(product) {
  const sounds = product.sounds.filter((sound) => sound.file || settings.showEmptySlots);

  if (sounds.length === 0) {
    return;
  }

  const section = getElement('sounds-section');
  section.hidden = false;
  section.innerHTML = `
    <h2>Hear the difference</h2>
    <div class="sound-list">${sounds.map(soundHtml).join('')}</div>
  `;

  const players = section.querySelectorAll('audio');

  for (const player of players) {
    player.addEventListener('play', () => {
      players.forEach((other) => {
        if (other !== player) {
          other.pause();
        }
      });
    });
  }
}
