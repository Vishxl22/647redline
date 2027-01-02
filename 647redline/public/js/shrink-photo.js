// Makes a photo smaller before it is sent. Drawing it again also removes the hidden details
// inside phone photos, such as the location where it was taken.

const LONGEST_SIDE = 1600; // pixels
const QUALITY = 0.85; // 1 is the best and biggest

export async function shrinkPhoto(file) {
  const picture = await createImageBitmap(file).catch(() => {
    throw new Error('We could not open that photo. Please choose a JPG, PNG or WebP photo.');
  });
  const scale = Math.min(1, LONGEST_SIDE / Math.max(picture.width, picture.height));
  const canvas = document.createElement('canvas');

  canvas.width = Math.round(picture.width * scale);
  canvas.height = Math.round(picture.height * scale);
  canvas.getContext('2d').drawImage(picture, 0, 0, canvas.width, canvas.height);

  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (photo) => (photo ? resolve(photo) : reject(new Error('We could not read that photo.'))),
      'image/jpeg',
      QUALITY,
    );
  });
}
