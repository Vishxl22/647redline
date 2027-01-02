// The Play button and slider of a power chart. Play moves the slider from low to high RPM.

const PLAY_SECONDS = 5;

// showRpm runs every time the slider moves.
export function addRpmPlayer(playButton, slider, showRpm) {
  const lowRpm = Number(slider.min);
  const highRpm = Number(slider.max);
  let isPlaying = false;
  let playRpm = lowRpm;
  let lastFrameTime = 0;

  function stop() {
    isPlaying = false;
    playButton.textContent = 'Play';
  }

  // Runs about 60 times a second while playing.
  function moveForward(frameTime) {
    if (!isPlaying || !playButton.isConnected) {
      return;
    }

    const passed = (frameTime - lastFrameTime) / 1000;
    lastFrameTime = frameTime;
    playRpm = Math.min(highRpm, playRpm + (passed / PLAY_SECONDS) * (highRpm - lowRpm));
    slider.value = playRpm;
    showRpm();

    if (playRpm >= highRpm) {
      stop();
    } else {
      requestAnimationFrame(moveForward);
    }
  }

  playButton.addEventListener('click', () => {
    if (isPlaying) {
      stop();
      return;
    }

    playRpm = Number(slider.value) >= highRpm ? lowRpm : Number(slider.value);
    isPlaying = true;
    playButton.textContent = 'Pause';
    lastFrameTime = performance.now();
    requestAnimationFrame(moveForward);
  });

  slider.addEventListener('input', () => {
    stop();
    showRpm();
  });
}
