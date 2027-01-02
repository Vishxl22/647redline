// jsdom cannot open or draw pictures. This pretends to, so shrink-photo.js can run.
// The drawn photo is a new small JPG, like the one a browser makes.

export function addFakePictures(window) {
  const canvas = window.HTMLCanvasElement.prototype;

  canvas.getContext = () => ({ drawImage() {} });
  canvas.toBlob = function toBlob(done, type) {
    done(new Blob([`drawn at ${this.width} x ${this.height}`], { type }));
  };

  globalThis.createImageBitmap = async (file) => {
    if (!file.type.startsWith('image/')) {
      throw new Error('This is not a picture.');
    }
    return { width: 4000, height: 3000 };
  };
}
