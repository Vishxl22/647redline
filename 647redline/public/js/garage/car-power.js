// The power of one car: the chart, the parts it could add, and what they cost.

import { escapeHtml, formatPrice, getElement } from '../helpers.js';
import { findEstimate, getCarPower, getPricePerHp, getUpgrades } from '../power-math.js';
import { addEngineSound } from '../product/engine-sound.js';
import { addRpmPlayer } from '../rpm-player.js';
import { rangeText } from './car-card.js';
import { drawCarChart } from './car-chart.js';

function upgradeHtml(upgrade) {
  const { product } = upgrade;
  const price = product
    ? `${formatPrice(upgrade.price)}${product.sample ? ' (sample price)' : ''}`
    : `about ${formatPrice(upgrade.price)}`;
  const seller = product
    ? `<a href="product.html?id=${product.id}">See this part</a>`
    : `Not sold by us. <a href="${escapeHtml(upgrade.priceLink)}" target="_blank" rel="noopener">Price from here</a>. ${escapeHtml(upgrade.priceNote)}`;

  return `
    <li class="upgrade">
      <label class="tick">
        <input type="checkbox" value="${upgrade.id}" data-upgrade>
        <span><b>${escapeHtml(upgrade.name)}</b> +${rangeText(upgrade)} hp, ${price}</span>
      </label>
      <p class="small">${seller}</p>
    </li>`;
}

function nowHtml(car, power) {
  if (car.dynoHp) {
    return `<p class="power-now"><b>${car.dynoHp}</b> wheel hp, from your dyno sheet</p>`;
  }
  if (power.now) {
    return `<p class="power-now"><b>${rangeText(power.now)}</b> wheel hp, estimated</p>`;
  }
  return `
    <p class="power-now"><b>+${rangeText(power.gainNow)}</b> hp from your mods, estimated</p>
    <p>We do not have a power chart for this engine yet. Add the number from your dyno sheet under "Change details" to see your total.</p>`;
}

function chartHtml(chart, showNext) {
  return `
    ${chart.html}
    <p class="chart-key car-chart-key">
      <span class="key-stock">Stock</span>
      <span class="key-now">Now</span>
      <span class="key-next" ${showNext ? '' : 'hidden'}>With the parts you pick (shaded area is the likely range)</span>
    </p>
    <div class="readouts" aria-live="off">
      <p><b id="car-rpm"></b> rpm</p>
      <p><b id="car-stock-hp"></b> hp stock</p>
      <p><b id="car-now-hp"></b> hp now</p>
      <p class="power-text" ${showNext ? '' : 'hidden'}><b id="car-next-hp"></b> hp with the parts</p>
    </div>`;
}

function totalHtml(power, pickedCount) {
  if (pickedCount === 0) {
    return '<p>Tick a part to see the power it could add and what it costs.</p>';
  }

  const perHp = getPricePerHp(power.price, power.extra);

  return `
    <p class="estimate-total"><b>+${rangeText(power.extra)} hp</b> for ${formatPrice(power.price)}</p>
    <p>That is about $${Math.round(perHp.best)} to $${Math.round(perHp.worst)} for each hp, before shipping, tax and installation.</p>`;
}

export function showCarPower(container, car) {
  const estimate = findEstimate(car.engine);
  const upgrades = getUpgrades(car);
  const hasChart = Boolean(estimate);
  let picked = [];
  let power = getCarPower(car, picked);
  let chart = hasChart ? drawCarChart(estimate, power, false) : null;

  container.innerHTML = `
    <h2>Power</h2>
    ${nowHtml(car, power)}
    <div id="car-chart"></div>
    ${
      hasChart
        ? `<div class="dyno-controls">
            <button type="button" id="car-play">Play</button>
            <label class="rpm-slider">Engine speed
              <input id="car-slider" type="range" min="${chart.lowRpm}" max="${chart.highRpm}" step="50" value="${chart.highRpm}">
            </label>
          </div>`
        : ''
    }
    <h3>Add more power</h3>
    ${
      upgrades.length > 0
        ? `<ul class="upgrade-list">${upgrades.map(upgradeHtml).join('')}</ul><div id="upgrade-total" role="status"></div>`
        : '<p>We have no more power parts for this car right now. <a href="contact.html?topic=part">Ask us what we can get</a>.</p>'
    }
    <p class="small">These are estimates from numbers published online, not dyno runs of your car. Your result depends on the car, the fuel and the tune. Gains do not add up fully, so a second part counts for less.</p>`;

  function showRpm() {
    const rpm = Number(getElement('car-slider').value);
    const at = (range) =>
      rangeText({ low: chart.powerAt(rpm, range.low), high: chart.powerAt(rpm, range.high) });

    getElement('car-rpm-line').setAttribute('x1', chart.xOf(rpm));
    getElement('car-rpm-line').setAttribute('x2', chart.xOf(rpm));
    getElement('car-rpm').textContent = Math.round(rpm).toLocaleString('en-CA');
    getElement('car-stock-hp').textContent = Math.round(chart.powerAt(rpm, power.stockPeak));
    getElement('car-now-hp').textContent = at(power.now);
    getElement('car-next-hp').textContent = at(power.next);
  }

  function showPicked() {
    const ids = [...container.querySelectorAll('[data-upgrade]:checked')].map((box) => box.value);
    picked = upgrades.filter((upgrade) => ids.includes(upgrade.id));
    power = getCarPower(car, picked);

    if (hasChart) {
      chart = drawCarChart(estimate, power, picked.length > 0);
      getElement('car-chart').innerHTML = chartHtml(chart, picked.length > 0);
      showRpm();
    }
    if (upgrades.length > 0) {
      getElement('upgrade-total').innerHTML = totalHtml(power, picked.length);
    }
  }

  showPicked();
  for (const box of container.querySelectorAll('[data-upgrade]')) {
    box.addEventListener('change', showPicked);
  }

  if (hasChart) {
    addRpmPlayer(getElement('car-play'), getElement('car-slider'), showRpm);
    if (estimate.hasEngineSound) {
      addEngineSound(getElement('car-play'), getElement('car-slider'));
    }
  }
}
