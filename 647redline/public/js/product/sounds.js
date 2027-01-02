// Sound and video clips. Only one plays at a time, and none start by themselves.

import { escapeHtml, getElement } from '../helpers.js';
import { settings } from '../settings.js';

function playerHtml(file) {
  if (!file) {
    return '<div class="empty-slot small-slot"><span>Sound clip needed</span></div>';
  }
  // A video loads its first picture, so people can see what it is.
  return file.endsWith('.mp4')
    ? `<video controls playsinline preload="metadata" src="${escapeHtml(file)}"></video>`
    : `<audio controls preload="none" src="${escapeHtml(file)}"></audio>`;
}

function soundHtml(sound) {
  const player = playerHtml(sound.file);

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
    <h2>Hear it</h2>
    <div class="sound-list">${sounds.map(soundHtml).join('')}</div>
  `;

  const players = section.querySelectorAll('audio, video');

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
