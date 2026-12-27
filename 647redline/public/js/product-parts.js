// Pieces of a product that appear on both the home page and the product page.

import { settings } from './settings.js';
import { checkFit, getPrice, getVersions, isOnSale } from './shop-rules.js';
import { getCar } from './storage.js';
import { describeCar, escapeHtml, formatPrice, photoHtml } from './helpers.js';

export function priceHtml(product) {
  const sampleNote = product.sample ? '<small>Sample price</small>' : '';

  if (!isOnSale(product)) {
    return `<p class="price">${formatPrice(product.price)} ${sampleNote}</p>`;
  }

  return `
    <p class="price">
      ${formatPrice(getPrice(product))}
      <s>${formatPrice(product.price)}</s>
      <span class="sale-label">Sale</span>
      ${sampleNote}
    </p>
  `;
}

export function fitHtml(product) {
  const car = getCar();

  if (!car) {
    return '';
  }

  const carName = escapeHtml(describeCar(car));
  const messages = {
    fits: `Fits your ${carName}`,
    check: `Check fit first for your ${carName}`,
    no: `Does not fit your ${carName}`,
  };
  const result = checkFit(product, car);

  return `<p class="fit fit-${result}">${messages[result]}</p>`;
}

export function stockText(inStock) {
  if (inStock <= 0) {
    return 'Sold out';
  }
  if (inStock <= settings.lowStockFrom) {
    return `Only ${inStock} left`;
  }
  return `${inStock} in stock`;
}

// Adds up stock and sales for every version of a part.
export function getProductTotals(product, stock) {
  let inStock = 0;
  let sold = 0;

  for (const version of getVersions(product)) {
    inStock += stock[version.sku]?.inStock ?? 0;
    sold += stock[version.sku]?.sold ?? 0;
  }

  return { inStock, sold };
}

export function soldHtml(sold) {
  return sold >= settings.showSoldFrom ? `<span class="sold">${sold} sold</span>` : '';
}

export function productCardHtml(product, stock) {
  const address = `product.html?id=${product.id}`;
  const totals = getProductTotals(product, stock);
  const offRoadNote = product.offRoad ? '<p class="off-road-tag">Off-road use only</p>' : '';

  return `
    <article class="card">
      <a class="card-photo" href="${address}" aria-label="${escapeHtml(product.name)}">
        ${photoHtml(product.photos[0].file, product.photos[0].label)}
      </a>
      <div class="card-text">
        <h3><a href="${address}">${escapeHtml(product.name)}</a></h3>
        <p>${escapeHtml(product.shortText)}</p>
        ${offRoadNote}
        ${fitHtml(product)}
        ${priceHtml(product)}
        <p class="stock">${stockText(totals.inStock)} ${soldHtml(totals.sold)}</p>
      </div>
    </article>
  `;
}
