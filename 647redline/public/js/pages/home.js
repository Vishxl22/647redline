// Home page: front photo, car picker and the list of parts.

import { getStock } from '../api.js';
import { showCarPicker } from '../car-picker.js';
import { describeCar, getElement, photoHtml } from '../helpers.js';
import { showLayout } from '../layout.js';
import { productCardHtml } from '../product-parts.js';
import { checkFit, getVisibleProducts, isOnSale } from '../shop-rules.js';
import { getCar } from '../storage.js';

// Put your photo in media/home and write its name here, for example 'media/home/car-night.jpg'.
const FRONT_PHOTO = 'media/home/car-night.jpg';

let stock = {};

function showSection(sectionId, listId, products) {
  getElement(sectionId).hidden = products.length === 0;
  getElement(listId).innerHTML = products
    .map((product) => productCardHtml(product, stock))
    .join('');
}

function showParts() {
  const car = getCar();
  const allProducts = getVisibleProducts();
  let products = allProducts;
  let message = 'Choose your car above to see only what fits.';

  if (car) {
    const matches = allProducts.filter((product) => checkFit(product, car) !== 'no');

    if (matches.length > 0) {
      products = matches;
      message = `Showing parts for your ${describeCar(car)}.`;
    } else {
      message = `Nothing listed for your ${describeCar(car)} yet. Here is everything we carry.`;
    }
  }

  getElement('parts-message').textContent = message;

  const onSale = products.filter((product) => isOnSale(product));
  const performance = products.filter((product) => product.category === 'performance');
  const tech = products.filter((product) => product.category === 'tech');

  showSection('sale-section', 'sale-list', onSale);
  showSection('performance-section', 'performance-list', performance);
  showSection('tech-section', 'tech-list', tech);
}

async function startPage() {
  showLayout();
  getElement('front-photo').innerHTML = photoHtml(
    FRONT_PHOTO,
    'your car at night, front three-quarter view, car on the right',
  );
  showCarPicker(getElement('car-picker'), () => {
    showParts();
    getElement('parts').scrollIntoView();
  });

  try {
    stock = await getStock();
    showParts();
  } catch (error) {
    getElement('parts-message').textContent = error.message;
  }
}


startPage();
