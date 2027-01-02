// Cart page: parts, delivery address, shipping choice, off-road agreement and payment.

import { getProfile, getShippingRates, getStock, saveProfile, startCheckout } from '../api.js';
import { describeCar, escapeHtml, formatPrice, getElement, runWithButton } from '../helpers.js';
import { showLayout } from '../layout.js';
import { goToPage } from '../navigation.js';
import { titleHtml, underTitleHtml } from '../product-parts.js';
import { settings } from '../settings.js';
import { checkFit, findBySku, getPrice } from '../shop-rules.js';
import { getCar, getCart, isLoggedIn, setCartQuantity } from '../storage.js';

const PROVINCES = ['AB', 'BC', 'MB', 'NB', 'NL', 'NS', 'NT', 'NU', 'ON', 'PE', 'QC', 'SK', 'YT'];

let stock = {};
let shippingRates = [];
let hasAccount = false; // true once we know who is logged in

function getSubtotal() {
  return getCart().reduce((total, item) => {
    return total + getPrice(findBySku(item.sku).product) * item.quantity;
  }, 0);
}

function hasOffRoadParts() {
  return getCart().some((item) => findBySku(item.sku).product.offRoad);
}

// ----- Parts in the cart -----

function cartLineHtml(item) {
  const { product, version } = findBySku(item.sku);
  const car = getCar();
  const inStock = stock[item.sku]?.inStock ?? 0;
  const wrongCar = car && checkFit(product, car) === 'no';

  return `
    <div class="cart-line">
      <div>
        <h3><a href="product.html?id=${product.id}">${titleHtml(product)}</a></h3>
        ${underTitleHtml(product)}
        <p>${escapeHtml(version.optionText)}</p>
        ${wrongCar ? `<p class="message bad">Does not fit your ${escapeHtml(describeCar(car))}.</p>` : ''}
        ${item.quantity > inStock ? `<p class="message bad">Only ${inStock} in stock.</p>` : ''}
      </div>
      <label>Quantity
        <input type="number" min="0" max="${inStock}" value="${item.quantity}" data-sku="${item.sku}">
      </label>
      <b>${formatPrice(getPrice(product) * item.quantity)}</b>
      <button type="button" class="link-button" data-remove="${item.sku}">Remove</button>
    </div>`;
}

function showCartLines() {
  getElement('cart-lines').innerHTML = getCart().map(cartLineHtml).join('');

  for (const input of document.querySelectorAll('[data-sku]')) {
    input.addEventListener('change', () => {
      const wanted = Math.max(0, Math.floor(Number(input.value)));
      setCartQuantity(input.dataset.sku, Math.min(wanted, Number(input.max)));
      showCartPage();
    });
  }

  for (const button of document.querySelectorAll('[data-remove]')) {
    button.addEventListener('click', () => {
      setCartQuantity(button.dataset.remove, 0);
      showCartPage();
    });
  }
}

// ----- Delivery form -----

function deliveryFormHtml() {
  const car = getCar();
  const provinceOptions = PROVINCES.map((code) => `<option>${code}</option>`).join('');

  return `
    <form id="address-form">
      <h2>Delivery in Canada</h2>
      <label>Full name <input id="full-name" autocomplete="name" maxlength="100" required></label>
      <label>Email <input id="email" type="email" autocomplete="email" maxlength="200" required></label>
      <label>Phone, for the courier <input id="phone" type="tel" autocomplete="tel" maxlength="30" required></label>
      <label>Street address <input id="street" autocomplete="street-address" maxlength="200" required></label>
      <div class="form-row">
        <label>City <input id="city" autocomplete="address-level2" maxlength="100" required></label>
        <label>Province <select id="province" autocomplete="address-level1" required><option value=""></option>${provinceOptions}</select></label>
        <label>Postal code <input id="postal-code" autocomplete="postal-code" pattern="[A-Za-z]\\d[A-Za-z] ?\\d[A-Za-z]\\d" title="Example: M5V 2T6" required></label>
      </div>
      <label>Car these parts are for <input id="car" value="${car ? escapeHtml(describeCar(car)) : ''}" placeholder="2005 350Z, VQ35DE" maxlength="100" required></label>
      <button type="submit" id="rates-button">See shipping prices</button>
      <p class="message" id="rates-message" role="status"></p>
      <p><a href="contact.html?topic=us-quote">Shipping to the United States? Request a quote</a></p>
    </form>
    <form id="pay-form" hidden></form>
  `;
}

function getAddress() {
  return {
    name: getElement('full-name').value.trim(),
    email: getElement('email').value.trim(),
    phone: getElement('phone').value.trim(),
    street: getElement('street').value.trim(),
    city: getElement('city').value.trim(),
    province: getElement('province').value,
    postalCode: getElement('postal-code').value.trim().toUpperCase(),
  };
}

// Fills in the delivery details a customer saved in their account.
async function fillSavedDetails() {
  const profile = isLoggedIn() ? await getProfile().catch(() => null) : null;

  if (!profile) {
    return;
  }

  hasAccount = true;

  const boxes = {
    'full-name': profile.name,
    email: profile.email,
    phone: profile.phone,
    street: profile.street,
    city: profile.city,
    province: profile.province,
    'postal-code': profile.postalCode,
  };

  for (const [id, value] of Object.entries(boxes)) {
    const box = getElement(id);

    // Keep anything they already typed.
    if (!box.value) {
      box.value = value;
    }
  }
}

// ----- Shipping choice and payment -----

function agreementHtml() {
  if (!hasOffRoadParts()) {
    return '';
  }

  const { agreementText, notOnRoadText } = settings.offRoadParts;

  return `
    <fieldset class="agreement">
      <legend>Off-road parts</legend>
      <label class="tick"><input type="checkbox" id="agree-off-road" required> <span>${escapeHtml(agreementText)}</span></label>
      <label class="tick"><input type="checkbox" id="agree-not-on-road" required> <span>${escapeHtml(notOnRoadText)}</span></label>
    </fieldset>`;
}

function saveDetailsHtml() {
  return hasAccount
    ? '<label class="tick"><input type="checkbox" id="save-details" checked> <span>Save these delivery details to my account</span></label>'
    : '';
}

function shippingRateHtml(rate, index) {
  return `
    <label class="rate">
      <input type="radio" name="rate" value="${escapeHtml(rate.code)}" ${index === 0 ? 'checked' : ''}>
      <span>${escapeHtml(rate.name)}<small>${escapeHtml(rate.days)}</small></span>
      <b>${formatPrice(rate.price)}</b>
    </label>`;
}

function getChosenRate() {
  const code = document.querySelector('input[name="rate"]:checked').value;
  return shippingRates.find((rate) => rate.code === code);
}

function updateTotal() {
  getElement('total').textContent = formatPrice(getSubtotal() + getChosenRate().price);
}

function showPayForm() {
  const form = getElement('pay-form');

  form.hidden = false;
  form.innerHTML = `
    <fieldset><legend>Shipping</legend>${shippingRates.map(shippingRateHtml).join('')}</fieldset>
    ${agreementHtml()}
    ${saveDetailsHtml()}
    <p class="total-row"><span>Total${settings.collectTax ? ' before tax' : ''}</span> <b id="total"></b></p>
    <button type="submit" id="pay-button">Pay with card</button>
    <p class="small">You pay on Stripe's secure page. We never see your card number.</p>
    <p class="message" id="pay-message" role="status"></p>
  `;

  for (const input of document.querySelectorAll('input[name="rate"]')) {
    input.addEventListener('change', updateTotal);
  }

  updateTotal();
}

async function loadShippingRates() {
  const answer = await getShippingRates(getCart(), getAddress());
  shippingRates = answer.rates;
  showPayForm();
}

// Paying matters more, so a problem here does not stop it.
async function saveDetails(address) {
  if (getElement('save-details')?.checked) {
    await saveProfile(address).catch(() => {});
  }
}

async function pay() {
  const address = getAddress();
  const answer = await startCheckout({
    items: getCart(),
    address,
    car: getElement('car').value.trim(),
    shippingCode: getChosenRate().code,
    shippingPrice: getChosenRate().price,
    agreedOffRoad: getElement('agree-off-road')?.checked ?? false,
    agreedNotOnRoad: getElement('agree-not-on-road')?.checked ?? false,
  });

  await saveDetails(address);
  goToPage(answer.paymentAddress); // Stripe's page
}

// ----- Page -----

function showCartPage() {
  const page = getElement('cart-page');

  if (getCart().length === 0) {
    page.innerHTML =
      '<h1>Your cart is empty</h1><a class="button" href="index.html#parts">See all parts</a>';
    return;
  }

  // Keep the delivery form as it is when only the cart lines change.
  if (!getElement('address-form')) {
    page.innerHTML = `
      <h1>Your cart</h1>
      <div class="two-columns">
        <div>
          <div id="cart-lines"></div>
          <p class="total-row"><span>Parts</span> <b id="subtotal"></b></p>
        </div>
        <div>${deliveryFormHtml()}</div>
      </div>`;
    addFormEvents();
    fillSavedDetails();
  }

  showCartLines();
  getElement('subtotal').textContent = formatPrice(getSubtotal());

  // The old shipping price may be wrong now, so ask for it again.
  getElement('pay-form').hidden = true;
}

function addFormEvents() {
  getElement('address-form').addEventListener('submit', (event) => {
    event.preventDefault();
    getElement('rates-message').textContent = '';
    runWithButton(getElement('rates-button'), getElement('rates-message'), loadShippingRates);
  });

  getElement('address-form').addEventListener('input', () => {
    getElement('pay-form').hidden = true;
  });

  getElement('pay-form').addEventListener('submit', (event) => {
    event.preventDefault();
    runWithButton(getElement('pay-button'), getElement('pay-message'), pay);
  });
}

async function startPage() {
  showLayout();

  try {
    stock = await getStock();
    showCartPage();
  } catch (error) {
    getElement('cart-page').textContent = error.message;
  }
}

startPage();
