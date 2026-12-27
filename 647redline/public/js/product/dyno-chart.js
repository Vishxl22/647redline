// Interactive dyno chart. Press play or drag the RPM slider.
//
// The numbers come from a CSV file with these columns:
//   run,seconds,rpm,power_hp,torque_lbft
// run is "before" or "after". seconds is the time in the sound clip at that RPM,
// so the engine sound stays matched to the line on the chart.

import { escapeHtml, getElement } from '../helpers.js';
import { settings } from '../settings.js';

const WIDTH = window.innerWidth < 600 ? 480 : 900; // narrower on phones, so it stays readable
const HEIGHT = 380;
const MARGIN = { left: 50, right: 20, top: 20, bottom: 40 };

function readCsv(text) {
  const runs = { before: [], after: [] };
  const lines = text.trim().split('\n').slice(1); // skip the heading line

  for (const line of lines) {
    const [run, seconds, rpm, power, torque] = line.trim().split(',');

    if (runs[run]) {
      runs[run].push({
        seconds: Number(seconds),
        rpm: Number(rpm),
        power: Number(power),
        torque: Number(torque),
      });
    }
  }

  return runs;
}

// Finds a value between two measured points. Example: power at 4,250 rpm.
export function readBetween(points, fromName, fromValue, toName) {
  const last = points[points.length - 1];

  if (fromValue <= points[0][fromName]) {
    return points[0][toName];
  }

  for (let i = 1; i < points.length; i++) {
    const left = points[i - 1];
    const right = points[i];

    if (fromValue <= right[fromName]) {
      const share = (fromValue - left[fromName]) / (right[fromName] - left[fromName]);
      return left[toName] + share * (right[toName] - left[toName]);
    }
  }

  return last[toName];
}

function chartHtml(runs, lowRpm, highRpm, topValue) {
  const xOf = (rpm) =>
    MARGIN.left + ((rpm - lowRpm) / (highRpm - lowRpm)) * (WIDTH - MARGIN.left - MARGIN.right);
  const yOf = (value) =>
    HEIGHT - MARGIN.bottom - (value / topValue) * (HEIGHT - MARGIN.top - MARGIN.bottom);

  function linePoints(points, name) {
    return points.map((point) => `${xOf(point.rpm)},${yOf(point[name])}`).join(' ');
  }

  let grid = '';
  for (let value = 0; value <= topValue; value += 50) {
    grid += `<line class="grid" x1="${MARGIN.left}" x2="${WIDTH - MARGIN.right}" y1="${yOf(value)}" y2="${yOf(value)}"/>
      <text x="${MARGIN.left - 8}" y="${yOf(value) + 5}" text-anchor="end">${value}</text>`;
  }
  for (let rpm = Math.ceil(lowRpm / 1000) * 1000; rpm <= highRpm; rpm += 1000) {
    grid += `<text x="${xOf(rpm)}" y="${HEIGHT - 12}" text-anchor="middle">${rpm / 1000}k</text>`;
  }

  const html = `
    <svg viewBox="0 0 ${WIDTH} ${HEIGHT}" role="img" aria-label="Power and torque by engine speed">
      ${grid}
      <g id="before-lines">
        <polyline class="power before" points="${linePoints(runs.before, 'power')}"/>
        <polyline class="torque before" points="${linePoints(runs.before, 'torque')}"/>
      </g>
      <polyline class="power" points="${linePoints(runs.after, 'power')}"/>
      <polyline class="torque" points="${linePoints(runs.after, 'torque')}"/>
      <line id="rpm-line" class="rpm-line" y1="${MARGIN.top}" y2="${HEIGHT - MARGIN.bottom}"/>
      <circle id="power-dot" class="power-dot" r="7"/>
      <circle id="torque-dot" class="torque-dot" r="7"/>
    </svg>`;

  return { html, xOf, yOf };
}

export async function showDynoChart(product) {
  const dyno = product.dyno;

  // Sample numbers never appear on the finished site.
  if (!dyno || !dyno.file || (dyno.sample && !settings.showEmptySlots)) {
    return;
  }

  const response = await fetch(dyno.file).catch(() => null);
  if (!response || !response.ok) {
    return;
  }

  const runs = readCsv(await response.text());
  const after = runs.after;
  if (after.length < 2) {
    return;
  }

  const hasBefore = runs.before.length > 1;
  const lowRpm = after[0].rpm;
  const highRpm = after[after.length - 1].rpm;
  const allValues = [...runs.before, ...after].flatMap((point) => [point.power, point.torque]);
  const topValue = Math.ceil(Math.max(...allValues) / 50) * 50;
  const chart = chartHtml(runs, lowRpm, highRpm, topValue);
  const section = getElement('dyno-section');

  section.hidden = false;
  section.innerHTML = `
    <h2>On the dyno</h2>
    ${dyno.sample ? '<p class="sample-note">Sample numbers that show how the chart works. This is not a real run.</p>' : ''}
    <div class="readouts" aria-live="off">
      <p><b id="rpm-now"></b> rpm</p>
      <p class="power-text"><b id="power-now"></b> hp <span id="power-gain"></span></p>
      <p><b id="torque-now"></b> lb-ft <span id="torque-gain"></span></p>
    </div>
    ${chart.html}
    <p class="chart-key"><span class="key-power">Power</span><span class="key-torque">Torque</span>${hasBefore ? '<span class="key-before">Before the part</span>' : ''}</p>
    <div class="dyno-controls">
      <button type="button" id="dyno-play">Play</button>
      <label class="rpm-slider">Engine speed
        <input id="rpm-slider" type="range" min="${lowRpm}" max="${highRpm}" step="50" value="${lowRpm}">
      </label>
      ${hasBefore ? '<label class="tick"><input id="show-before" type="checkbox" checked> Show before</label>' : ''}
      ${dyno.sound ? '<label class="tick"><input id="dyno-sound-on" type="checkbox" checked> Sound</label>' : ''}
    </div>
    ${dyno.sound ? `<audio id="dyno-sound" src="${escapeHtml(dyno.sound)}" preload="none"></audio>` : ''}
  `;

  const slider = getElement('rpm-slider');
  const playButton = getElement('dyno-play');
  const sound = getElement('dyno-sound');
  let isPlaying = false;
  let secondsNow = after[0].seconds;
  let lastFrameTime = 0;

  function showGain(id, name, rpm, value) {
    const gain = Math.round(value) - Math.round(readBetween(runs.before, 'rpm', rpm, name));
    getElement(id).textContent = `(${gain >= 0 ? '+' : ''}${gain})`;
  }

  // Moves the marker and updates the numbers.
  function showRpm(rpm) {
    const power = readBetween(after, 'rpm', rpm, 'power');
    const torque = readBetween(after, 'rpm', rpm, 'torque');
    const x = chart.xOf(rpm);

    getElement('rpm-line').setAttribute('x1', x);
    getElement('rpm-line').setAttribute('x2', x);
    getElement('power-dot').setAttribute('cx', x);
    getElement('power-dot').setAttribute('cy', chart.yOf(power));
    getElement('torque-dot').setAttribute('cx', x);
    getElement('torque-dot').setAttribute('cy', chart.yOf(torque));

    getElement('rpm-now').textContent = Math.round(rpm).toLocaleString('en-CA');
    getElement('power-now').textContent = Math.round(power);
    getElement('torque-now').textContent = Math.round(torque);

    if (hasBefore) {
      showGain('power-gain', 'power', rpm, power);
      showGain('torque-gain', 'torque', rpm, torque);
    }
  }

  function stop() {
    isPlaying = false;
    playButton.textContent = 'Play';
    sound?.pause();
  }

  // Runs about 60 times a second while playing.
  function moveForward(frameTime) {
    if (!isPlaying || !playButton.isConnected) {
      sound?.pause();
      return;
    }

    const passed = (frameTime - lastFrameTime) / 1000;
    lastFrameTime = frameTime;
    secondsNow = sound && !sound.paused ? sound.currentTime : secondsNow + passed;

    const rpm = readBetween(after, 'seconds', secondsNow, 'rpm');
    slider.value = rpm;
    showRpm(rpm);

    if (secondsNow >= after[after.length - 1].seconds) {
      stop();
    } else {
      requestAnimationFrame(moveForward);
    }
  }

  async function play() {
    if (secondsNow >= after[after.length - 1].seconds) {
      secondsNow = after[0].seconds; // start again from the beginning
    }

    if (sound) {
      sound.muted = !getElement('dyno-sound-on').checked;
      sound.currentTime = secondsNow;
      await sound.play().catch(() => {}); // the chart still moves if the sound cannot play
    }

    isPlaying = true;
    playButton.textContent = 'Pause';
    lastFrameTime = performance.now();
    requestAnimationFrame(moveForward);
  }

  playButton.addEventListener('click', () => (isPlaying ? stop() : play()));

  slider.addEventListener('input', () => {
    stop();
    secondsNow = readBetween(after, 'rpm', Number(slider.value), 'seconds');
    showRpm(Number(slider.value));
  });

  getElement('show-before')?.addEventListener('change', (event) => {
    getElement('before-lines').style.display = event.target.checked ? '' : 'none';
  });

  getElement('dyno-sound-on')?.addEventListener('change', (event) => {
    sound.muted = !event.target.checked;
  });

  showRpm(lowRpm);
}
