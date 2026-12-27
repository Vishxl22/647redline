// Rules about products, prices and fit.
// The website AND the server use this file, so they always agree on the price.

import { products } from '../data/products.js';
import { settings } from './settings.js';

// Products a customer is allowed to see.
export function getVisibleProducts() {
  return products.filter((product) => !product.offRoad || settings.offRoadParts.show);
}

export function findProduct(productId) {
  return getVisibleProducts().find((product) => product.id === productId);
}

// Today's date in Toronto, written like 2027-01-31.
export function getToday() {
  return new Date().toLocaleDateString('en-CA', { timeZone: 'America/Toronto' });
}

export function isOnSale(product, today = getToday()) {
  if (!product.sale) {
    return false;
  }

  return today >= product.sale.starts && today <= product.sale.ends;
}

export function getPrice(product, today = getToday()) {
  return isOnSale(product, today) ? product.sale.price : product.price;
}

// A SKU is the code for one exact version of a part.
// Example: vq37-intake--red--black
export function makeSku(product, choiceIds) {
  return [product.id, ...choiceIds].join('--');
}

// Lists every version of a part: one for each mix of choices.
export function getVersions(product) {
  let versions = [{ choiceIds: [], choiceNames: [] }];

  for (const group of product.optionGroups) {
    const longerVersions = [];

    for (const version of versions) {
      for (const choice of group.choices) {
        longerVersions.push({
          choiceIds: [...version.choiceIds, choice.id],
          choiceNames: [...version.choiceNames, `${group.name}: ${choice.name}`],
        });
      }
    }

    versions = longerVersions;
  }

  return versions.map((version) => ({
    sku: makeSku(product, version.choiceIds),
    choiceIds: version.choiceIds,
    optionText: version.choiceNames.join(', '),
  }));
}

// Finds the product and version for a SKU, or returns null.
export function findBySku(sku) {
  for (const product of getVisibleProducts()) {
    const version = getVersions(product).find((item) => item.sku === sku);

    if (version) {
      return { product, version };
    }
  }

  return null;
}

// Returns 'fits', 'check', 'no' or 'unknown' (no car chosen yet).
export function checkFit(product, car) {
  if (!car) {
    return 'unknown';
  }

  const match = product.fits.find((fit) => {
    const sameModel = fit.model === car.model;
    const yearInRange = car.year >= fit.from && car.year <= fit.to;
    const sameEngine = fit.engine === '*' || fit.engine === car.engine;

    return sameModel && yearInRange && sameEngine;
  });

  if (!match) {
    return 'no';
  }

  return match.sure ? 'fits' : 'check';
}
