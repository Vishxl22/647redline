// "Estimated power" chart. People tick mods and see a likely range of wheel horsepower.
// The numbers and their sources are in data/power-estimates.js.

import { vq35deEstimate } from '../../data/power-estimates.js';
import { escapeHtml, getElement } from '../helpers.js';
import { settings } from '../settings.js';

const estimates = { VQ35DE: vq35deEstimate };

const WIDTH = window.innerWidth < 600 ? 480 : 900; // narrower on phones, so it stays readable
const HEIGHT = 380;
const MARGIN = { left: 50, right: 20, top: 20, bottom: 40 };
const TOP_POWER = 300;
const PLAY_SECONDS = 5;

// Adds the gains together. The biggest counts in full, the others only partly.
export function addGains(gains, shareOfExtraMods) {
  const biggest = Math.max(0, ...gains);
  const others = gains.reduce((total, gain) => total + gain, 0) - biggest;
  return biggest + others * shareOfExtraMods;
}

function modHtml(mod) {
  return `
    <label class="choice">
      <input type="checkbox" value="${mod.id}" ${mod.id === 'spacer' ? 'checked' : ''}>
      <span>${escapeHtml(mod.name)}${mod.offRoad ? ' (off-road only)' : ''}</span>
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

export function showPowerEstimate(product) {
  const estimate = estimates[product.powerEstimate];
  if (!estimate) {
    return;
  }

  const { stockCurve, mods, totalSource } = estimate;
  const lowRpm = stockCurve[0][0];
  const highRpm = stockCurve[stockCurve.length - 1][0];
  const stockPeak = Math.max(...stockCurve.map(([, power]) => power));
  const section = getElement('estimate-section');

  const xOf = (rpm) =>
    MARGIN.left + ((rpm - lowRpm) / (highRpm - lowRpm)) * (WIDTH - MARGIN.left - MARGIN.right);
  const yOf = (power) =>
    HEIGHT - MARGIN.bottom - (power / TOP_POWER) * (HEIGHT - MARGIN.top - MARGIN.bottom);

  function gridHtml() {
    let html = '';
    for (let power = 0; power <= TOP_POWER; power += 50) {
      html += `<line class="grid" x1="${MARGIN.left}" x2="${WIDTH - MARGIN.right}" y1="${yOf(power)}" y2="${yOf(power)}"/>
        <text x="${MARGIN.left - 8}" y="${yOf(power) + 5}" text-anchor="end">${power}</text>`;
    }
    for (let rpm = lowRpm; rpm <= highRpm; rpm += 1000) {
      html += `<text x="${xOf(rpm)}" y="${HEIGHT - 12}" text-anchor="middle">${rpm / 1000}k</text>`;
    }
    return html;
  }

  section.hidden = false;
  section.innerHTML = `
    <h2>Estimated power</h2>
    <p class="sample-note">These are estimates from runs and claims published online. This is not a 647Redline dyno run.</p>
    <fieldset>
      <legend>Pick the mods on your ${estimate.engine}</legend>
      <div class="choices" id="mod-choices">${mods.map(modHtml).join('')}</div>
    </fieldset>
    <div class="readouts" aria-live="off">
      <p><b id="estimate-rpm"></b> rpm</p>
      <p><b id="estimate-stock"></b> hp stock</p>
      <p class="power-text"><b id="estimate-power"></b> hp with mods</p>
    </div>
    <svg viewBox="0 0 ${WIDTH} ${HEIGHT}" role="img" aria-label="Estimated wheel horsepower by engine speed">
      ${gridHtml()}
      <polygon id="estimate-range" class="estimate-range"/>
      <polyline class="before" points="${stockCurve.map(([rpm, power]) => `${xOf(rpm)},${yOf(power)}`).join(' ')}"/>
      <line id="estimate-line" class="rpm-line" y1="${MARGIN.top}" y2="${HEIGHT - MARGIN.bottom}"/>
    </svg>
    <p class="chart-key"><span class="key-power">Likely range with mods</span><span class="key-before">Typical stock car</span></p>
    <div class="dyno-controls">
      <button type="button" id="estimate-play">Play</button>
      <label class="rpm-slider">Engine speed
        <input id="estimate-slider" type="range" min="${lowRpm}" max="${highRpm}" step="50" value="${lowRpm}">
      </label>
    </div>
    <p id="estimate-total" class="estimate-total" role="status"></p>
    <p><a class="button" id="bundle-link" href="contact.html">Ask about these parts together</a></p>
    <details>
      <summary>Where these numbers come from</summary>
      <ul>
        ${mods.map(sourceHtml).join('')}
        <li><b>All together:</b> gains overlap, so the chart counts less than the full sum. <a href="${escapeHtml(totalSource[1])}" target="_blank" rel="noopener">${escapeHtml(totalSource[0])}</a></li>
      </ul>
      <p>All numbers are horsepower at the wheels. The stock line is a typical car, not one real run. Dynos, fuel, weather and engine condition change the result. A Rev-Up engine may gain less from the spacer.</p>
    </details>
  `;

  const slider = getElement('estimate-slider');
  const playButton = getElement('estimate-play');
  let gain = { low: 0, high: 0 };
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

  // The gain follows the shape of the stock line, so it is smaller at low rpm.
  function powerWith(peakGain, stockPower) {
    return stockPower * (1 + peakGain / stockPeak);
  }

  function showRpm() {
    const rpm = Number(slider.value);
    const stock = stockPowerAt(rpm);
    const low = Math.round(powerWith(gain.low, stock));
    const high = Math.round(powerWith(gain.high, stock));

    getElement('estimate-line').setAttribute('x1', xOf(rpm));
    getElement('estimate-line').setAttribute('x2', xOf(rpm));
    getElement('estimate-rpm').textContent = Math.round(rpm).toLocaleString('en-CA');
    getElement('estimate-stock').textContent = Math.round(stock);
    getElement('estimate-power').textContent = low === high ? low : `${low} to ${high}`;
  }

  function showMods() {
    const ticked = [...section.querySelectorAll('#mod-choices input:checked')];
    const picked = mods.filter((mod) => ticked.some((input) => input.value === mod.id));
    const linePoints = (peakGain) =>
      stockCurve.map(([rpm, power]) => `${xOf(rpm)},${yOf(powerWith(peakGain, power))}`);

    gain = {
      low: addGains(
        picked.map((mod) => mod.low),
        estimate.shareOfExtraMods,
      ),
      high: addGains(
        picked.map((mod) => mod.high),
        estimate.shareOfExtraMods,
      ),
    };

    const range = [...linePoints(gain.high), ...linePoints(gain.low).reverse()];
    getElement('estimate-range').setAttribute('points', range.join(' '));
    getElement('estimate-total').textContent =
      picked.length > 0
        ? `Estimated gain at the peak: ${Math.round(gain.low)} to ${Math.round(gain.high)} wheel hp.`
        : 'Pick a mod to see the estimated gain.';

    // Test pipes are only offered when the off-road section is switched on.
    const canAsk = picked.filter((mod) => !mod.offRoad || settings.offRoadParts.show);
    const note = `I am interested in: ${canAsk.map((mod) => mod.name).join(', ')}.`;
    getElement('bundle-link').hidden = canAsk.length === 0;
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
  getElement('mod-choices').addEventListener('change', showMods);

  slider.value = 6200; // start at the peak
  showMods();
}
