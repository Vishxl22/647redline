// "Estimated power" chart. People pick a setup and see the likely wheel horsepower.
// The numbers and their sources are in data/power-estimates.js.

import { vq35deEstimate } from '../../data/power-estimates.js';
import { escapeHtml, getElement } from '../helpers.js';
import { settings } from '../settings.js';
import { addEngineSound } from './engine-sound.js';

const estimates = [vq35deEstimate];

const isPhone = window.innerWidth < 600;
const WIDTH = isPhone ? 480 : 1000;
const HEIGHT = isPhone ? 440 : 460;
const MARGIN = { left: 50, right: 20, top: 20, bottom: 40 };
const GRID_STEP = 30;
const PLAY_SECONDS = 5;

// Adds the gains together. The biggest counts in full, the others only partly.
export function addGains(gains, shareOfExtraMods) {
  const biggest = Math.max(0, ...gains);
  const others = gains.reduce((total, gain) => total + gain, 0) - biggest;
  return biggest + others * shareOfExtraMods;
}

function setupHtml(setup, index) {
  return `
    <label class="choice">
      <input type="radio" name="setup" value="${index}" ${index === 0 ? 'checked' : ''}>
      <span>${escapeHtml(setup.name)}</span>
    </label>`;
}

function sourceHtml(mod) {
  const links = mod.links
    .map(
      ([name, link]) =>
        `<a href="${escapeHtml(link)}" target="_blank" rel="noopener">${escapeHtml(name)}</a>`,
    )
    .join(', ');

  return `<li><b>${escapeHtml(mod.name)}: ${mod.low} to ${mod.high} hp.</b> ${escapeHtml(mod.source)} ${links}</li>`;
}

// Returns true when this part has an estimate chart.
export function showPowerEstimate(product) {
  const estimate = estimates.find((item) => item.products.includes(product.id));
  if (!estimate) {
    return false;
  }

  const { stockCurve, mods, setups, lowestPower, highestPower, totalSource } = estimate;
  const lowRpm = stockCurve[0][0];
  const highRpm = stockCurve[stockCurve.length - 1][0];
  const stockPeak = Math.max(...stockCurve.map(([, power]) => power));
  const section = getElement('estimate-section');

  const xOf = (rpm) =>
    MARGIN.left + ((rpm - lowRpm) / (highRpm - lowRpm)) * (WIDTH - MARGIN.left - MARGIN.right);
  const yOf = (power) =>
    HEIGHT -
    MARGIN.bottom -
    ((power - lowestPower) / (highestPower - lowestPower)) * (HEIGHT - MARGIN.top - MARGIN.bottom);

  // The gain follows the shape of the stock line, so it is smaller at low rpm.
  const powerWith = (peakGain, stockPower) => stockPower * (1 + peakGain / stockPeak);

  const linePoints = (peakGain) =>
    stockCurve.map(([rpm, power]) => `${xOf(rpm)},${yOf(powerWith(peakGain, power))}`);

  function gridHtml() {
    let html = '';
    for (let power = lowestPower; power <= highestPower; power += GRID_STEP) {
      html += `<line class="grid" x1="${MARGIN.left}" x2="${WIDTH - MARGIN.right}" y1="${yOf(power)}" y2="${yOf(power)}"/>
        <text x="${MARGIN.left - 8}" y="${yOf(power) + 5}" text-anchor="end">${power}</text>`;
    }
    for (let rpm = lowRpm; rpm <= highRpm; rpm += 500) {
      html += `<text x="${xOf(rpm)}" y="${HEIGHT - 12}" text-anchor="middle">${rpm / 1000}k</text>`;
    }
    return html;
  }

  section.hidden = false;
  section.innerHTML = `
    <h2>Estimated power</h2>
    <p class="sample-note">These are estimates from runs and claims published online. This is not a 647Redline dyno run.</p>
    <fieldset>
      <legend>Pick your setup</legend>
      <div class="choices" id="setup-choices">${setups.map(setupHtml).join('')}</div>
    </fieldset>
    <p id="estimate-total" class="estimate-total" role="status"></p>
    <p id="estimate-off-road"><b>Test pipes are for off-road use only and are not legal on public roads.</b></p>
    <svg viewBox="0 0 ${WIDTH} ${HEIGHT}" role="img" aria-label="Estimated wheel horsepower by engine speed">
      ${gridHtml()}
      <polygon id="estimate-range" class="estimate-range"/>
      <polyline class="estimate-stock" points="${linePoints(0).join(' ')}"/>
      <polyline id="estimate-middle" class="estimate-middle"/>
      <line id="estimate-line" class="rpm-line" y1="${MARGIN.top}" y2="${HEIGHT - MARGIN.bottom}"/>
      <circle id="estimate-stock-dot" class="torque-dot" r="8"/>
      <circle id="estimate-power-dot" class="power-dot" r="8"/>
    </svg>
    <p class="chart-key">
      <span class="key-power">With this setup (shaded area is the likely range)</span>
      <span class="key-torque">Stock</span>
    </p>
    <div class="readouts" aria-live="off">
      <p><b id="estimate-rpm"></b> rpm</p>
      <p><b id="estimate-stock"></b> hp stock</p>
      <p class="power-text"><b id="estimate-power"></b> hp with this setup</p>
    </div>
    <div class="dyno-controls">
      <button type="button" id="estimate-play">Play</button>
      <label class="rpm-slider">Engine speed
        <input id="estimate-slider" type="range" min="${lowRpm}" max="${highRpm}" step="50" value="${lowRpm}">
      </label>
    </div>
    <p>The scale starts at ${lowestPower} hp, not zero, so the difference is easier to see. All numbers are horsepower at the wheels.</p>
    <p><a class="button" id="bundle-link" href="contact.html">Ask about this setup</a></p>
    <details>
      <summary>Where these numbers come from</summary>
      <ul>
        ${mods.map(sourceHtml).join('')}
        <li><b>All together:</b> gains overlap, so the chart counts less than the full sum. <a href="${escapeHtml(totalSource[1])}" target="_blank" rel="noopener">${escapeHtml(totalSource[0])}</a></li>
      </ul>
      <p>The stock line is a typical ${escapeHtml(estimate.engine)}, not one real run. Dynos, fuel, weather and engine condition change the result. A Rev-Up engine may gain less from the spacer.</p>
    </details>
  `;

  const slider = getElement('estimate-slider');
  const playButton = getElement('estimate-play');
  addEngineSound(playButton, slider);
  let gain = { low: 0, middle: 0, high: 0 };
  let isPlaying = false;
  let playRpm = lowRpm;
  let lastFrameTime = 0;

  function stockPowerAt(rpm) {
    const next = Math.max(
      1,
      stockCurve.findIndex(([pointRpm]) => pointRpm >= rpm),
    );
    const [leftRpm, leftPower] = stockCurve[next - 1];
    const [rightRpm, rightPower] = stockCurve[next];
    const share = (rpm - leftRpm) / (rightRpm - leftRpm);
    return leftPower + share * (rightPower - leftPower);
  }

  function moveDot(id, rpm, power) {
    getElement(id).setAttribute('cx', xOf(rpm));
    getElement(id).setAttribute('cy', yOf(power));
  }

  function showRpm() {
    const rpm = Number(slider.value);
    const stock = stockPowerAt(rpm);
    const low = Math.round(powerWith(gain.low, stock));
    const high = Math.round(powerWith(gain.high, stock));

    getElement('estimate-line').setAttribute('x1', xOf(rpm));
    getElement('estimate-line').setAttribute('x2', xOf(rpm));
    moveDot('estimate-stock-dot', rpm, stock);
    moveDot('estimate-power-dot', rpm, powerWith(gain.middle, stock));
    getElement('estimate-rpm').textContent = Math.round(rpm).toLocaleString('en-CA');
    getElement('estimate-stock').textContent = Math.round(stock);
    getElement('estimate-power').textContent = `${low} to ${high}`;
  }

  function showSetup() {
    const setup = setups[Number(section.querySelector('[name=setup]:checked').value)];
    const picked = mods.filter((mod) => setup.mods.includes(mod.id));
    const lowGains = picked.map((mod) => mod.low);
    const highGains = picked.map((mod) => mod.high);

    gain.low = addGains(lowGains, estimate.shareOfExtraMods);
    gain.high = addGains(highGains, estimate.shareOfExtraMods);
    gain.middle = (gain.low + gain.high) / 2;

    const range = [...linePoints(gain.high), ...linePoints(gain.low).reverse()];
    getElement('estimate-range').setAttribute('points', range.join(' '));
    getElement('estimate-middle').setAttribute('points', linePoints(gain.middle).join(' '));
    getElement('estimate-total').innerHTML =
      `<b>+${Math.round(gain.low)} to ${Math.round(gain.high)}</b> estimated wheel hp at the peak`;
    getElement('estimate-off-road').hidden = !picked.some((mod) => mod.offRoad);

    // The message leaves out test pipes while the off-road section is switched off.
    const canAsk = picked.filter((mod) => !mod.offRoad || settings.offRoadParts.show);
    const note = `I am interested in: ${canAsk.map((mod) => mod.name).join(', ')}.`;
    getElement('bundle-link').href =
      `contact.html?topic=part&part=${product.id}&note=${encodeURIComponent(note)}`;

    showRpm();
  }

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
  getElement('setup-choices').addEventListener('change', showSetup);

  slider.value = 6200; // start at the peak
  showSetup();
  return true;
}
