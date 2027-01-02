// jsdom cannot play sound. This pretends to, and sends the same events a browser does.

export function addFakeAudio(window) {
  const player = window.HTMLMediaElement.prototype;
  const playing = new WeakSet();

  Object.defineProperty(player, 'paused', {
    get() {
      return !playing.has(this);
    },
  });

  player.play = async function play() {
    playing.add(this);
    this.dispatchEvent(new window.Event('play'));
    this.dispatchEvent(new window.Event('playing'));
  };

  player.pause = function pause() {
    if (playing.delete(this)) {
      this.dispatchEvent(new window.Event('pause'));
    }
  };
}
