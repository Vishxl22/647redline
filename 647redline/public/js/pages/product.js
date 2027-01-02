// Product page. This file puts the page together.
// The interactive pieces each have their own file in js/product.

import { getStock } from '../api.js';
import { showCarPicker } from '../car-picker.js';
import { escapeHtml, formatPrice, getElement } from '../helpers.js';
import { showLayout } from '../layout.js';
import { getFromAddress } from '../navigation.js';
import { carsText, fitHtml, priceHtml, titleHtml, underTitleHtml } from '../product-parts.js';
import { settings } from '../settings.js';
import { findProduct, getPrice } from '../shop-rules.js';
import { showBeforeAfter } from '../product/before-after.js';
import { showBuyBox } from '../product/buy-box.js';
import { showDynoChart } from '../product/dyno-chart.js';
import { showPhotos } from '../product/photos.js';
import { showPowerEstimate } from '../product/power-estimate.js';
import { showReviews } from '../product/reviews.js';
import { showSounds } from '../product/sounds.js';

function listHtml(items) {
  return items.map((item) => `<li>${escapeHtml(item)}</li>`).join('');
}

function featuresHtml(product) {
  if (!product.features) {
    return '';
  }

  return `<h2>Features</h2><ul>${listHtml(product.features)}</ul>`;
}

function specsHtml(product) {
  return product.specs
    .filter(([, value]) => value || settings.showEmptySlots)
    .map(
      ([name, value]) =>
        `<div><dt>${escapeHtml(name)}</dt><dd>${escapeHtml(value || 'To confirm')}</dd></div>`,
    )
    .join('');
}

function fitmentHtml(product) {
  return product.fits
    .map((fit) => {
      const engine = fit.engine === '*' ? '' : `, ${fit.engine}`;
      const note = fit.sure ? '' : ' (check with us first)';
      const years = fit.from === fit.to ? fit.from : `${fit.from} to ${fit.to}`;
      return `<li>${escapeHtml(`${years} ${fit.model}${engine}${note}`)}</li>`;
    })
    .join('');
}

function installHtml(product) {
  let pdfButton = '';

  if (product.installPdf) {
    pdfButton = `<a class="button" href="${escapeHtml(product.installPdf)}" download>Download install guide (PDF)</a>`;
  } else if (settings.showEmptySlots) {
    pdfButton = '<p class="empty-slot small-slot">Install PDF button appears here</p>';
  }

  const time = product.installTime ? `<p>Time needed: ${escapeHtml(product.installTime)}</p>` : '';

  return `
    ${time}
    ${pdfButton}
    <p>In the GTA? <a href="contact.html?topic=labour&part=${product.id}">Contact us for labour prices</a>. A local shop does the installation.</p>
  `;
}

function warrantyHtml(product) {
  if (!product.warranty) {
    return '';
  }

  return `<p>Warranty: ${escapeHtml(product.warranty)}. <a href="policies.html">See the terms</a>.</p>`;
}

// Links to the parts people often buy with this one.
function goesWithHtml(product) {
  return (product.goesWith ?? [])
    .map(findProduct)
    .filter(Boolean)
    .map(
      (part) =>
        `<p>Goes with: <a href="product.html?id=${part.id}">${escapeHtml(part.name)}</a>, ${formatPrice(getPrice(part))}</p>`,
    )
    .join('');
}

function pageHtml(product) {
  return `
    <section class="band product-top">
      <div id="photos"></div>
      <div class="buy-column">
        <a class="back-link" href="index.html#parts">All parts</a>
        <h1>${titleHtml(product)}</h1>
        ${underTitleHtml(product)}
        <p class="lead">${escapeHtml(product.shortText)}</p>
        ${product.offRoad ? '<p class="off-road-notice">Off-road use only. Removes emissions equipment and is not legal on public roads.</p>' : ''}
        <div id="price">${priceHtml(product)}</div>
        <div id="buy-box"></div>
        ${goesWithHtml(product)}
        <details id="car-details">
          <summary id="car-summary">Check it against your car</summary>
          <div id="car-picker"></div>
        </details>
      </div>
    </section>

    <section class="band sheet">
      <div class="columns">
        <div>
          <h2>What it does</h2>
          ${product.description.map((text) => `<p>${escapeHtml(text)}</p>`).join('')}
          ${product.goodToKnow.length > 0 ? `<h3>Good to know</h3><ul>${listHtml(product.goodToKnow)}</ul>` : ''}
        </div>
        <div>
          <h2>What it fits</h2>
          <ul>${fitmentHtml(product)}</ul>
          <h3>In the box</h3>
          <ul>${listHtml(product.inTheBox)}</ul>
        </div>
        <div>
          ${featuresHtml(product)}
          <h2>Specs</h2>
          <dl>${specsHtml(product)}</dl>
        </div>
      </div>
    </section>

    <section class="band sheet" id="estimate-section" hidden></section>
    <section class="band sheet" id="dyno-section" hidden></section>
    <section class="band" id="before-after-section" hidden></section>
    <section class="band" id="sounds-section" hidden></section>

    <section class="band columns two">
      <div>
        <h2>Installation</h2>
        ${installHtml(product)}
        ${warrantyHtml(product)}
      </div>
      <div>
        <h2>Questions?</h2>
        <p>Ask us about this part. We will already know which one you mean.</p>
        <a class="button plain" href="contact.html?topic=part&part=${product.id}">Ask a question</a>
        <p><a href="contact.html?topic=us-quote&part=${product.id}">In the United States? Request a quote</a></p>
      </div>
    </section>

    <section class="band" id="reviews-section" hidden></section>
  `;
}

function showFit(product) {
  getElement('car-summary').innerHTML = fitHtml(product) || 'Check it against your car';
}

async function startPage() {
  showLayout();

  const product = findProduct(getFromAddress('id'));

  if (!product) {
    getElement('product-page').innerHTML =
      '<section class="band"><h1>Part not found</h1><a class="button" href="index.html#parts">See all parts</a></section>';
    return;
  }

  // Performance parts are dark. Other parts use the softer evening look.
  document.body.className = product.category === 'performance' ? 'night' : 'evening';
  document.title = `${product.name} / ${carsText(product)} | ${settings.shopName}`;
  getElement('product-page').innerHTML = pageHtml(product);

  showPhotos(product);

  // Buying and the car check load first, so a problem in the chart cannot break them.
  try {
    showBuyBox(product, await getStock());
  } catch (error) {
    getElement('buy-box').textContent = error.message;
  }

  showFit(product);
  showCarPicker(getElement('car-picker'), () => {
    showFit(product);
    getElement('car-details').open = false;
  });

  const hasEstimate = showPowerEstimate(product);
  if (!hasEstimate) {
    showDynoChart(product);
  }
  showBeforeAfter(product);
  showSounds(product);
  showReviews(product);
}

startPage();
