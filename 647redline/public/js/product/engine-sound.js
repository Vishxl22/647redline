// Engine sound for the power chart. The chart follows the recording.

const SOUND = {
  file: 'media/sounds/vq35de-chart.mp3',
  note: 'Recording of a heavily modified VQ35DE. A car with only the spacer will not sound like this.',

  // The RPM at each second of the recording: [second, rpm].
  // These were worked out from the pitch of the engine. Change them if you change the file.
  rpmTimes: [
    [0, 3950],
    [0.7, 4190],
    [1.7, 4520],
    [2.7, 4850],
    [3.7, 5265],
    [4.7, 5610],
    [5.7, 5930],
    [6.7, 6280],
    [7.7, 6600],
  ],
};

// Finds the RPM for a moment in the recording.
export function rpmAt(seconds) {
  const points = SOUND.rpmTimes;

  for (let i = 1; i < points.length; i++) {
    const [leftSecond, leftRpm] = points[i - 1];
    const [rightSecond, rightRpm] = points[i];

    if (seconds <= rightSecond) {
      const share = (seconds - leftSecond) / (rightSecond - leftSecond);
      return leftRpm + share * (rightRpm - leftRpm);
    }
  }

  return points[points.length - 1][1];
}

// Adds the on/off box. The sound stays off until the visitor ticks it.
export function addEngineSound(playButton, slider) {
  const box = playButton.parentElement;
  const audio = new Audio();
  audio.preload = 'none'; // downloads only when someone plays it
  audio.src = SOUND.file;

  box.insertAdjacentHTML(
    'afterend',
    `<label class="tick"><input type="checkbox" id="engine-sound-on"> Engine sound</label>
     <p id="engine-sound-note" role="status">${SOUND.note}</p>`,
  );

  const checkbox = document.getElementById('engine-sound-on');
  const note = document.getElementById('engine-sound-note');

  // Moving the slider also moves the lines and numbers on the chart.
  function moveChart(rpm) {
    slider.value = rpm;
    slider.dispatchEvent(new Event('input'));
  }

  function followSound() {
    // Stop if the visitor left this page.
    if (!playButton.isConnected) {
      audio.pause();
      return;
    }

    if (!audio.paused) {
      moveChart(rpmAt(audio.currentTime));
      playButton.textContent = 'Pause';
      requestAnimationFrame(followSound);
    }
  }

  audio.addEventListener('playing', followSound);
  audio.addEventListener('pause', () => {
    playButton.textContent = 'Play';
  });
  audio.addEventListener('ended', () => {
    moveChart(rpmAt(audio.duration));
    playButton.textContent = 'Play';
  });
  audio.addEventListener('error', () => {
    checkbox.checked = false;
    note.textContent = 'The engine sound could not load.';
  });

  checkbox.addEventListener('change', () => audio.pause());
  slider.addEventListener('pointerdown', () => audio.pause());
  slider.addEventListener('keydown', () => audio.pause());

  // While the sound is on, the chart's Play button controls the recording instead.
  box.addEventListener(
    'click',
    (event) => {
      if (event.target !== playButton || !checkbox.checked) {
        return;
      }

      event.stopPropagation();
      if (audio.paused) {
        audio.play().catch(() => {}); // the error message above covers a missing file
      } else {
        audio.pause();
      }
    },
    true,
  );
}
