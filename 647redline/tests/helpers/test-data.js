// Made-up parts, people and orders for the tests. Your real parts are not used here,
// so changing a real price never breaks a test.

import { products } from '../../public/data/products.js';

// A full part like the ones in products.js. Pass in only what matters for your test:
//   makePart({ id: 'test-sale', price: 100, sale: { price: 80, ... } })
export function makePart(changes = {}) {
  return {
    id: 'test-part',
    name: 'Test part',
    category: 'performance',
    sample: false,
    offRoad: false,
    price: 100,
    sale: null,
    weightKg: 2,
    boxCm: { length: 30, width: 20, height: 10 },
    shortText: 'A part for tests.',
    description: ['It does nothing.'],
    goodToKnow: [],
    inTheBox: ['One test part'],
    specs: [['Material', 'Steel']],
    fits: [{ model: '350Z', from: 2003, to: 2006, engine: 'VQ35DE', sure: true }],
    optionGroups: [],
    photos: [{ file: 'media/test.jpg', label: 'Test part', points: [] }],
    beforeAfter: null,
    dyno: null,
    sounds: [],
    installPdf: '',
    installTime: '',
    sampleStock: 5,
    ...changes,
  };
}

// Puts a made-up part in the store until this test file ends.
export function addPart(changes) {
  const part = makePart(changes);
  products.push(part);
  return part;
}

export const COLOURS = {
  name: 'Colour',
  choices: [
    { id: 'red', name: 'Red', colour: '#c00', photo: 'media/test-red.jpg' },
    { id: 'black', name: 'Black', colour: '#000', photo: '' },
  ],
};

export const TEST_CAR = { model: '350Z', year: 2005, engine: 'VQ35DE' };

export function makeAddress(changes = {}) {
  return {
    name: 'Sam Driver',
    email: 'sam@example.com',
    phone: '416-555-0100',
    street: '1 Test Street',
    city: 'Toronto',
    province: 'ON',
    postalCode: 'M5V 2T6',
    ...changes,
  };
}

// What the cart page sends to /api/checkout.
export function makeCheckout(changes = {}) {
  return {
    items: [{ sku: 'test-part', quantity: 1 }],
    address: makeAddress(),
    car: '2005 350Z (VQ35DE)',
    shippingCode: 'standard',
    shippingPrice: 20,
    agreedOffRoad: false,
    agreedNotOnRoad: false,
    ...changes,
  };
}
