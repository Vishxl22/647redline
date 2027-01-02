// Options, stock count, quantity and the Add to cart button.

import { joinStockAlert } from '../api.js';
import { escapeHtml, getElement, runWithButton, showMessage } from '../helpers.js';
import { soldHtml, stockText, getProductTotals } from '../product-parts.js';
import { makeSku } from '../shop-rules.js';
import { getCartQuantity, setCartQuantity } from '../storage.js';
import { showBigPhoto } from './photos.js';
import { showYearCheck } from './year-check.js';

function optionGroupHtml(group, groupIndex) {
  const choices = group.choices
    .map((choice, choiceIndex) => {
      const colourDot = choice.colour
        ? `<i class="colour-dot" style="background:${escapeHtml(choice.colour)}"></i>`
        : '';

      return `
        <label class="choice">
          <input type="radio" name="option-${groupIndex}" value="${choice.id}" ${choiceIndex === 0 ? 'checked' : ''}>
          <span>${colourDot}${escapeHtml(choice.name)}</span>
        </label>`;
    })
    .join('');

  return `<fieldset><legend>${escapeHtml(group.name)}</legend><div class="choices">${choices}</div></fieldset>`;
}

function getChosenIds(product) {
  return product.optionGroups.map((group, index) => {
    return document.querySelector(`input[name="option-${index}"]:checked`).value;
  });
}

export function showBuyBox(product, stock) {
  const { sold } = getProductTotals(product, stock);

  getElement('buy-box').innerHTML = `
    <div id="year-check"></div>
    ${product.optionGroups.map(optionGroupHtml).join('')}
    <p class="stock"><span id="stock-text"></span> ${soldHtml(sold)}</p>
    <div id="buy-row">
      <label>Quantity <input id="quantity" type="number" min="1" value="1"></label>
      <button type="button" id="add-button">Add to cart</button>
    </div>
    <form id="alert-form" hidden>
      <label>Email me when it is back <input id="alert-email" type="email" autocomplete="email" required></label>
      <button type="submit" id="alert-button">Notify me</button>
    </form>
    <p class="message" id="buy-message" role="status"></p>
  `;

  const message = getElement('buy-message');

  function getSku() {
    return makeSku(product, getChosenIds(product));
  }

  function getInStock() {
    return stock[getSku()]?.inStock ?? 0;
  }

  // Shows the stock for the chosen version, and either the cart button or the email form.
  function updateStock() {
    const inStock = getInStock();

    getElement('stock-text').textContent = stockText(inStock);
    getElement('quantity').max = inStock;
    getElement('buy-row').hidden = inStock === 0;
    getElement('alert-form').hidden = inStock > 0;
    message.textContent = '';
  }

  // If the picked choice has its own photo, show it.
  function updatePhoto(input) {
    const group = product.optionGroups[Number(input.name.replace('option-', ''))];
    const choice = group.choices.find((item) => item.id === input.value);

    if (choice.photo) {
      showBigPhoto({ file: choice.photo, label: `${product.name}, ${choice.name}`, points: [] });
    }
  }

  for (const input of document.querySelectorAll('#buy-box input[type="radio"]')) {
    input.addEventListener('change', () => {
      updateStock();
      updatePhoto(input);
    });
  }

  getElement('add-button').addEventListener('click', () => {
    const wanted = Number(getElement('quantity').value);
    const total = getCartQuantity(getSku()) + wanted;

    if (!Number.isInteger(wanted) || wanted < 1) {
      showMessage(message, 'Enter a quantity of 1 or more.', 'bad');
    } else if (total > getInStock()) {
      showMessage(message, `We only have ${getInStock()}, counting what is in your cart.`, 'bad');
    } else {
      setCartQuantity(getSku(), total);
      showMessage(message, 'Added.');
      message.insertAdjacentHTML('beforeend', ' <a href="cart.html">Go to cart</a>');
    }
  });

  getElement('alert-form').addEventListener('submit', (event) => {
    event.preventDefault();
    runWithButton(getElement('alert-button'), message, async () => {
      await joinStockAlert(getElement('alert-email').value, getSku());
      showMessage(message, 'You are on the list. We will email you when it is back.');
    });
  });

  // Parts such as the CarPlay module depend on the year the car is registered as.
  if (product.yearCheck) {
    showYearCheck(product, (choiceId) => {
      document.querySelector(`#buy-box input[value="${choiceId}"]`).checked = true;
      updateStock();
    });
  }

  updateStock();
}
