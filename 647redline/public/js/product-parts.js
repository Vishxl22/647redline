// Pieces of a product that appear on both the home page and the product page.

import { cars } from '../data/cars.js';
import { settings } from './settings.js';
import { checkFit, getPrice, getVersions, isOnSale } from './shop-rules.js';
import { getCar } from './storage.js';
import { describeCar, escapeHtml, formatPrice, photoHtml } from './helpers.js';

// The cars a part fits, for its title: '350Z, G35'.
// A part that fits only the G35 sedan says 'G35 sedan', so coupe owners do not buy it.
export function carsText(product) {
  const models = new Set(product.fits.map((fit) => fit.model));

  const names = [...models].map((model) => {
    const shortName = model.replace(/ (sedan|coupe)$/, '');
    const bodyStyles = cars.map((car) => car.model).filter((name) => name.startsWith(shortName));

    return bodyStyles.every((name) => models.has(name)) ? shortName : model;
  });

  return [...new Set(names)].join(', ');
}

// '647 Plenum Spacer / 350Z, G35', with the cars in smaller text.
// The space after the / never breaks, so the / is not left alone at the end of a line.
export function titleHtml(product) {
  const carNames = escapeHtml(carsText(product));
  return `${escapeHtml(product.name)} <small class="title-cars">/&nbsp;${carNames}</small>`;
}

// ['A', 'B', 'C'] becomes 'A, B and C'.
function joinWords(words) {
  const start = words.slice(0, -1).join(', ');
  return start ? `${start} and ${words.at(-1)}` : words.join('');
}

// The small line under a title: 'For VQ35DE' or 'Made by JoyeAuto'.
export function underTitleHtml(product) {
  const sureFits = product.fits.filter((fit) => fit.sure);
  const fits = sureFits.length > 0 ? sureFits : product.fits;
  const engines = [...new Set(fits.map((fit) => fit.engine))].filter((engine) => engine !== '*');
  const lines = [];

  if (engines.length > 0) {
    lines.push(`For ${joinWords(engines)}`);
  }
  if (product.madeBy) {
    lines.push(`Made by ${product.madeBy}`);
  }

  return lines.map((line) => `<p class="under-title">${escapeHtml(line)}</p>`).join('');
}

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
        <h3><a href="${address}">${titleHtml(product)}</a></h3>
        ${underTitleHtml(product)}
        <p>${escapeHtml(product.shortText)}</p>
        ${offRoadNote}
        ${fitHtml(product)}
        ${priceHtml(product)}
        <p class="stock">${stockText(totals.inStock)} ${soldHtml(totals.sold)}</p>
      </div>
    </article>
  `;
}
