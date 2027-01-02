// Draws the power chart of one garage car with three lines: stock, now, and with the picked parts.

import { readBetween } from '../product/dyno-chart.js';

const isPhone = window.innerWidth < 600;
const WIDTH = isPhone ? 480 : 1000;
const HEIGHT = isPhone ? 440 : 420;
const MARGIN = { left: 50, right: 20, top: 20, bottom: 40 };
const GRID_STEP = 50;

// estimate is from data/power-estimates.js. power is from getCarPower.
// showNext is false until a part is picked, so the red line does not cover the black one.
export function drawCarChart(estimate, power, showNext) {
  const points = estimate.stockCurve.map(([rpm, hp]) => ({ rpm, hp }));
  const lowRpm = points[0].rpm;
  const highRpm = points[points.length - 1].rpm;
  const weakest = Math.min(power.stockPeak, power.next.low);
  const bottom = Math.floor((points[0].hp * weakest) / power.stockPeak / GRID_STEP) * GRID_STEP;
  const top = Math.ceil((Math.max(power.stockPeak, power.next.high) + 5) / GRID_STEP) * GRID_STEP;

  const xOf = (rpm) =>
    MARGIN.left + ((rpm - lowRpm) / (highRpm - lowRpm)) * (WIDTH - MARGIN.left - MARGIN.right);
  const yOf = (hp) =>
    HEIGHT -
    MARGIN.bottom -
    ((hp - bottom) / (top - bottom)) * (HEIGHT - MARGIN.top - MARGIN.bottom);

  // Every line keeps the shape of the stock line and is stretched to reach its own peak.
  const powerAt = (rpm, peak) => (readBetween(points, 'rpm', rpm, 'hp') * peak) / power.stockPeak;
  const linePoints = (peak) => points.map(({ rpm }) => `${xOf(rpm)},${yOf(powerAt(rpm, peak))}`);
  const middle = (range) => (range.low + range.high) / 2;

  let grid = '';
  const step = top - bottom > 400 ? 100 : GRID_STEP;
  for (let hp = bottom; hp <= top; hp += step) {
    grid += `<line class="grid" x1="${MARGIN.left}" x2="${WIDTH - MARGIN.right}" y1="${yOf(hp)}" y2="${yOf(hp)}"/>
      <text x="${MARGIN.left - 8}" y="${yOf(hp) + 5}" text-anchor="end">${hp}</text>`;
  }
  for (let rpm = lowRpm; rpm <= highRpm; rpm += 500) {
    grid += `<text x="${xOf(rpm)}" y="${HEIGHT - 12}" text-anchor="middle">${rpm / 1000}k</text>`;
  }

  const range = [...linePoints(power.next.high), ...linePoints(power.next.low).reverse()];
  const nextHtml = `
    <polygon class="next-range" points="${range.join(' ')}"/>
    <polyline class="next-line" points="${linePoints(middle(power.next)).join(' ')}"/>`;
  const html = `
    <svg viewBox="0 0 ${WIDTH} ${HEIGHT}" role="img" aria-label="Estimated wheel horsepower by engine speed: stock, now and with the picked parts">
      ${grid}
      <polyline class="stock-line" points="${linePoints(power.stockPeak).join(' ')}"/>
      <polyline class="now-line" points="${linePoints(middle(power.now)).join(' ')}"/>
      ${showNext ? nextHtml : ''}
      <line id="car-rpm-line" class="rpm-line" y1="${MARGIN.top}" y2="${HEIGHT - MARGIN.bottom}"/>
    </svg>`;

  return { html, xOf, powerAt, lowRpm, highRpm, bottom };
}
