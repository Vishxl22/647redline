// Checks an order from the website before we trust it.
// Prices always come from products.js, never from the customer's browser.

import { findBySku, getPrice } from '../public/js/shop-rules.js';
import { CustomerError, readEmail, readText } from './replies.js';

export const PROVINCES = [
  'AB',
  'BC',
  'MB',
  'NB',
  'NL',
  'NS',
  'NT',
  'NU',
  'ON',
  'PE',
  'QC',
  'SK',
  'YT',
];

export function readItems(items) {
  if (!Array.isArray(items) || items.length === 0 || items.length > 20) {
    throw new CustomerError('Your cart is empty.');
  }

  const usedSkus = new Set();

  return items.map((item) => {
    const match = findBySku(item?.sku);
    const quantity = Number(item?.quantity);

    if (!match || usedSkus.has(item.sku)) {
      throw new CustomerError('A part in your cart is no longer available. Please remove it.');
    }
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 99) {
      throw new CustomerError('Please check the quantities in your cart.');
    }
    if (match.product.sample) {
      throw new CustomerError(`${match.product.name} is not for sale yet.`);
    }

    usedSkus.add(item.sku);

    return {
      sku: item.sku,
      product: match.product,
      optionText: match.version.optionText,
      quantity,
      price: getPrice(match.product),
    };
  });
}

export function readAddress(address) {
  const postalCode = readText(address?.postalCode, 'postal code', 7).toUpperCase().replace(' ', '');

  if (!PROVINCES.includes(address?.province)) {
    throw new CustomerError('Please choose a province.');
  }
  if (!/^[A-Z]\d[A-Z]\d[A-Z]\d$/.test(postalCode)) {
    throw new CustomerError('Please check the postal code.');
  }

  return {
    name: readText(address.name, 'full name', 100),
    email: readEmail(address.email),
    phone: readText(address.phone, 'phone', 30),
    street: readText(address.street, 'street address', 200),
    city: readText(address.city, 'city', 100),
    province: address.province,
    postalCode: `${postalCode.slice(0, 3)} ${postalCode.slice(3)}`,
  };
}
