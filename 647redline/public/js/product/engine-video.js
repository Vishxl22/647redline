// Engine sound for the power chart, played from a YouTube video.
// The chart follows the video, and the video stays on YouTube. We never copy the sound.
// YouTube's rules say the player must stay visible, so do not hide it or make it tiny.

const VIDEO = {
  id: '3jO5UTPPQM8',
  start: 23, // seconds
  end: 39,

  // What the RPM is at each second of the video: [second, rpm].
  // Watch the video and change these, or add more, so the chart matches the sound.
  rpmTimes: [
    [23, 4000],
    [39, 6600],
  ],
};

// Finds the RPM for a moment in the video.
export function rpmAt(seconds) {
  const points = VIDEO.rpmTimes;

  if (seconds <= points[0][0]) {
    return points[0][1];
  }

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

// Loads YouTube's player code once.
function loadYouTube() {
  return new Promise((resolve, reject) => {
    if (window.YT?.Player) {
      resolve();
      return;
    }

    window.onYouTubeIframeAPIReady = resolve;
    const script = document.createElement('script');
    script.src = 'https://www.youtube.com/iframe_api';
    script.onerror = reject;
    document.head.append(script);
  });
}

// Adds the on/off box. YouTube loads only after the visitor ticks it.
export function addEngineVideo(playButton, slider) {
  const box = playButton.parentElement;
  let player = null;
  let isReady = false;
  let isPlaying = false;

  box.insertAdjacentHTML(
    'afterend',
    `<label class="tick"><input type="checkbox" id="engine-video-on"> Engine sound (YouTube)</label>
     <div id="engine-video" hidden>
       <div style="max-width: 400px; aspect-ratio: 16 / 9; min-height: 200px"><div id="engine-player"></div></div>
       <p id="engine-video-note">Example VQ35DE sound. It is not a recording of this dyno chart.</p>
     </div>`,
  );

  const checkbox = document.getElementById('engine-video-on');
  const videoBox = document.getElementById('engine-video');
  const note = document.getElementById('engine-video-note');

  // Moving the slider also moves the lines and numbers on the chart.
  function moveChart(rpm) {
    slider.value = rpm;
    slider.dispatchEvent(new Event('input'));
  }

  function followVideo() {
    if (!isPlaying || !playButton.isConnected) {
      return;
    }

    const seconds = player.getCurrentTime();
    moveChart(rpmAt(seconds));
    playButton.textContent = 'Pause';

    if (seconds >= VIDEO.end) {
      player.pauseVideo();
    } else {
      requestAnimationFrame(followVideo);
    }
  }

  function videoChanged(event) {
    isPlaying = event.data === window.YT.PlayerState.PLAYING;

    if (isPlaying) {
      followVideo();
    } else {
      playButton.textContent = 'Play';
    }
  }

  function videoFailed() {
    isReady = false;
    checkbox.checked = false;
    note.innerHTML = `This video cannot play here. <a href="https://www.youtube.com/watch?v=${VIDEO.id}&t=${VIDEO.start}s" target="_blank" rel="noopener">Watch it on YouTube</a>.`;
  }

  checkbox.addEventListener('change', async () => {
    if (!checkbox.checked) {
      videoBox.hidden = true;
      player?.pauseVideo?.();
      return;
    }

    videoBox.hidden = false;
    if (player) {
      return;
    }

    try {
      await loadYouTube();
    } catch {
      videoFailed();
      return;
    }

    player = new window.YT.Player('engine-player', {
      width: '100%',
      height: '100%',
      host: 'https://www.youtube-nocookie.com',
      videoId: VIDEO.id,
      playerVars: { start: VIDEO.start, end: VIDEO.end, playsinline: 1, rel: 0 },
      events: {
        onReady: () => {
          isReady = true;
        },
        onStateChange: videoChanged,
        onError: videoFailed,
      },
    });
  });

  // While the sound is on, the chart's Play button controls the video instead.
  box.addEventListener(
    'click',
    (event) => {
      if (event.target !== playButton || !checkbox.checked || !isReady) {
        return;
      }

      event.stopPropagation();
      if (isPlaying) {
        player.pauseVideo();
        return;
      }

      const seconds = player.getCurrentTime();
      if (seconds < VIDEO.start || seconds >= VIDEO.end - 0.5) {
        player.seekTo(VIDEO.start, true);
      }
      player.playVideo();
    },
    true,
  );
}
