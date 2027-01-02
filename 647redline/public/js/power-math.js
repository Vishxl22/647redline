// The maths for estimated power. The product page and My Garage both use this file.
// A "gain" looks like { low: 5, high: 15 } and means wheel horsepower at the peak.

import { powerEstimates } from '../data/power-estimates.js';
import { settings } from './settings.js';
import { checkFit, findProduct, getPrice } from './shop-rules.js';

const USUAL_SHARE = 0.75; // for engines that are not in power-estimates.js

// Adds the gains together. The biggest counts in full, the others only partly.
export function addGains(gains, shareOfExtraMods) {
  const biggest = Math.max(0, ...gains);
  const others = gains.reduce((total, gain) => total + gain, 0) - biggest;
  return biggest + others * shareOfExtraMods;
}

export function findEstimate(engine) {
  return powerEstimates.find((estimate) => estimate.engine === engine) ?? null;
}

export function getStockPeak(estimate) {
  return Math.max(...estimate.stockCurve.map(([, power]) => power));
}

// The kinds of mods we have numbers for. Off-road ones stay hidden while they are switched off.
export function getKnownMods(engine) {
  const mods = findEstimate(engine)?.mods ?? [];
  return mods.filter((mod) => !mod.offRoad || settings.offRoadParts.show);
}

// The total gain of a list of mods.
export function getTotalGain(mods, engine) {
  const share = findEstimate(engine)?.shareOfExtraMods ?? USUAL_SHARE;

  return {
    low: addGains(
      mods.map((mod) => mod.low),
      share,
    ),
    high: addGains(
      mods.map((mod) => mod.high),
      share,
    ),
  };
}

// Parts this car could add: they fit, and the car does not have that kind yet.
export function getUpgrades(car) {
  const upgrades = [];

  for (const mod of getKnownMods(car.engine)) {
    const product = mod.productId ? findProduct(mod.productId) : null;
    const hasIt = car.mods.some((item) => item.kind === mod.id);
    const fits = product ? checkFit(product, car) !== 'no' : Boolean(mod.usualPrice);

    if (!hasIt && fits) {
      upgrades.push({
        id: mod.id,
        name: mod.name,
        low: mod.low,
        high: mod.high,
        source: mod.source,
        product, // null when we do not sell it
        price: product ? getPrice(product) : mod.usualPrice.amount,
        priceLink: product ? '' : mod.usualPrice.link,
        priceNote: product ? '' : mod.usualPrice.note,
      });
    }
  }

  return upgrades;
}

// Works out the power of a car now, and with the picked upgrades added.
export function getCarPower(car, picked) {
  const estimate = findEstimate(car.engine);
  const stockPeak = estimate ? getStockPeak(estimate) : null;
  const gainNow = getTotalGain(car.mods, car.engine);
  const gainNext = getTotalGain([...car.mods, ...picked], car.engine);
  const extra = { low: gainNext.low - gainNow.low, high: gainNext.high - gainNow.high };
  let now = null;

  if (car.dynoHp) {
    now = { low: car.dynoHp, high: car.dynoHp }; // a real dyno number beats an estimate
  } else if (estimate) {
    now = { low: stockPeak + gainNow.low, high: stockPeak + gainNow.high };
  }

  return {
    stockPeak,
    gainNow,
    now, // null when we know nothing about this engine
    extra,
    next: now && { low: now.low + extra.low, high: now.high + extra.high },
    price: picked.reduce((total, upgrade) => total + upgrade.price, 0),
  };
}

// The price of one horsepower. The best case divides by the high end of the estimate.
export function getPricePerHp(price, gain) {
  return { best: price / gain.high, worst: price / gain.low };
}
