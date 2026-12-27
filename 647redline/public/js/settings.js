// SHOP SETTINGS
// Change the shop here. Both the website and the server read this file.
// Never put passwords or secret keys here, because visitors can open it.

export const settings = {
  shopName: '647Redline',
  contactEmail: '647redline@gmail.com',
  phoneNumbers: ['647-997-7302', '647-766-8190'], // delete one to stop showing it
  instagram: '', // full link, for example 'https://www.instagram.com/yourname'
  tiktok: '',

  // true  = pretend server with sample stock. Nobody can pay.
  // false = real database, shipping and Stripe checkout.
  demoMode: true,

  // true  = show labelled boxes where photos, clips and PDFs are missing.
  // false = hide anything that has not been added yet. Use false when you launch.
  showEmptySlots: true,

  // "24 sold" appears only after this many real sales.
  showSoldFrom: 10,

  // "Only 3 left" appears at this number or lower.
  lowStockFrom: 3,

  // Turn on only if you are registered to collect GST/HST and Stripe Tax is set up.
  collectTax: false,

  shipping: {
    // 'flat' uses the prices below. 'live' asks Shippo for real rates.
    mode: 'flat',
    flatRates: [
      { code: 'standard', name: 'Standard, tracked', days: '4 to 8 business days', price: 20 },
      { code: 'express', name: 'Express, tracked', days: '1 to 3 business days', price: 35 },
    ],
  },

  // Shown on the policies page and product pages.
  returnDays: 30,
  intakeWarranty: '', // for example '1 year'. While empty, the site says "length to be confirmed".

  offRoadParts: {
    // false hides test pipes and downpipes everywhere and blocks their checkout.
    show: false,
    // Change the version whenever you change the wording. Both are saved with each order.
    agreementVersion: 'draft-1',
    agreementText:
      'This part removes or replaces emissions equipment. It is for off-road use only and ' +
      'cannot legally be used on public roads. I am responsible for how it is installed and used.',
    notOnRoadText: 'The car I am buying this for is not driven on public roads.',
  },
};
