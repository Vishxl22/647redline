// SHIPPING
// This is the only file that talks to the shipping company.
// To switch companies, change getLiveRates and keep the same answer:
//   [{ code, name, days, price }]
//
// Shippo guide: https://docs.goshippo.com

import { settings } from '../public/js/settings.js';
import { CustomerError } from './replies.js';

// Puts every part in one box: the longest length and width, with the heights added up.
export function packOneBox(items) {
  const box = { length: 0, width: 0, height: 0, weight: 0 };

  for (const { product, quantity } of items) {
    box.length = Math.max(box.length, product.boxCm.length);
    box.width = Math.max(box.width, product.boxCm.width);
    box.height += product.boxCm.height * quantity;
    box.weight += product.weightKg * quantity;
  }

  return box;
}

async function getLiveRates(env, items, address) {
  const box = packOneBox(items);

  const response = await fetch('https://api.goshippo.com/shipments/', {
    method: 'POST',
    headers: {
      Authorization: `ShippoToken ${env.SHIPPO_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      address_from: {
        name: settings.shopName,
        street1: env.SHIP_FROM_STREET,
        city: env.SHIP_FROM_CITY,
        state: env.SHIP_FROM_PROVINCE,
        zip: env.SHIP_FROM_POSTAL_CODE,
        country: 'CA',
      },
      address_to: {
        name: address.name,
        street1: address.street,
        city: address.city,
        state: address.province,
        zip: address.postalCode,
        country: 'CA',
        phone: address.phone,
      },
      parcels: [
        {
          length: String(box.length),
          width: String(box.width),
          height: String(box.height),
          distance_unit: 'cm',
          weight: String(box.weight),
          mass_unit: 'kg',
        },
      ],
      async: false,
    }),
  });

  if (!response.ok) {
    throw new Error(`Shippo answered ${response.status}: ${await response.text()}`);
  }

  const shipment = await response.json();

  return shipment.rates
    .filter((rate) => rate.currency === 'CAD')
    .map((rate) => ({
      code: rate.servicelevel.token,
      name: `${rate.provider} ${rate.servicelevel.name}`,
      days: rate.estimated_days ? `About ${rate.estimated_days} business days` : '',
      price: Number(rate.amount),
    }))
    .sort((a, b) => a.price - b.price);
}

export async function getShippingRates(env, items, address) {
  if (settings.shipping.mode === 'flat') {
    return settings.shipping.flatRates;
  }

  const rates = await getLiveRates(env, items, address);

  if (rates.length === 0) {
    throw new CustomerError(
      'We could not find a shipping price for that address. Please contact us.',
    );
  }

  return rates;
}
