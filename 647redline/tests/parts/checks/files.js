// Every photo, PDF, sound and dyno file is really in the public folder.
// Capital letters count: Cloudflare sees Photo.jpg and photo.jpg as two files, Windows does not.

import assert from 'node:assert/strict';
import { readdirSync } from 'node:fs';

const PUBLIC = new URL('../../../public/', import.meta.url);
const allFiles = readdirSync(PUBLIC, { recursive: true }).map((file) => file.replaceAll('\\', '/'));

function getFiles(product) {
  const { photos, sounds, optionGroups, beforeAfter, dyno, buildDateCheck, installPdf } = product;
  const choices = optionGroups.flatMap((group) => group.choices);

  return [
    installPdf,
    ...photos.map((photo) => photo.file),
    ...sounds.map((sound) => sound.file),
    ...choices.map((choice) => choice.photo),
    beforeAfter?.before,
    beforeAfter?.after,
    dyno?.file,
    dyno?.sound,
    buildDateCheck?.labelPhoto,
  ].filter(Boolean); // empty ones are not added yet
}

export const filesCheck = {
  name: 'uses files that exist',
  appliesTo: (product) => getFiles(product).length > 0,

  run(product) {
    for (const file of getFiles(product)) {
      assert.ok(allFiles.includes(file), `public/${file} is missing. Check the capital letters.`);
    }
  },
};
