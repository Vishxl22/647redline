// Pretend Shippo. Returns the rates in this.rates and remembers what was asked.

export class FakeShippo {
  constructor() {
    this.reset();
  }

  reset() {
    this.shipments = [];
    this.isBroken = false; // true makes Shippo answer with an error
    this.rates = [
      makeRate('Purolator', 'Express', '42.10', 2),
      makeRate('Canada Post', 'Regular', '18.55', 6),
    ];
  }

  handles(url) {
    return url.hostname === 'api.goshippo.com';
  }

  async answer(request) {
    if (this.isBroken) {
      return new Response('Shippo is broken', { status: 500 });
    }

    this.shipments.push(await request.json());
    return Response.json({ rates: this.rates });
  }
}

export function makeRate(provider, service, amount, days, currency = 'CAD') {
  return {
    provider,
    amount,
    currency,
    estimated_days: days,
    servicelevel: { name: service, token: `${provider}-${service}`.toLowerCase() },
  };
}
